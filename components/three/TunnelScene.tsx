"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { TUNNEL, smooth } from "@/lib/tunnel";
import TunnelLogo from "./TunnelLogo";

export type TunnelState = {
  /** Skrollin edistyminen 0–1 */
  progress: number;
  /** Hiiren sijainti -1…1 (parallaksi) */
  px: number;
  py: number;
  /** Hetki (performance.now), jolloin WebGL-tunneli tuli näkyviin; ennen sitä seinät pysyvät paikallaan julistekuvan kanssa samassa asennossa */
  revealedAt?: number;
};

export type Tier = "low" | "high";

type Props = {
  state: React.RefObject<TunnelState>;
  tier: Tier;
  images: string[];
  /** Vähennetty liike: ei kameran liikettä, piirretään vain kerran */
  still?: boolean;
  active?: boolean;
  onReady?: () => void;
  /**
   * "all": koko tunneli (oletus). "walls": seinät, partikkelit ja rengas ilman logoa (valmiiksi renderöityjä kuvia varten).
   * "logo": pelkkä partikkelilogo läpinäkyvällä taustalla valmiiksi renderöityjen kuvien päällä.
   */
  layer?: "all" | "walls" | "logo";
  /** Kamera seuraa edistymistä viiveettä (kuvien kaappaus ja kuvien päälle piirrettävä logo) */
  snap?: boolean;
  /** Kuvien kaappaus: ruudut piirretään vain käskystä (advance) */
  capture?: boolean;
};

/** Tunnelin asetukset laitetason mukaan (mobiilissa kevyempi). */
const CONFIG = {
  high: { rings: 9, perRing: 5, particles: 1600, dpr: [1, 1.75] as [number, number], segments: 28 },
  low: { rings: 6, perRing: 4, particles: 500, dpr: [1, 1.25] as [number, number], segments: 16 },
};

const RADIUS = 6;
const SPACING = 7.5;
const START_Z = 6;

/* ---------------- Näyttöpaneelin shader ---------------- */
const panelVertex = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const panelFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uSat;
  uniform float uBright;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uTime;
  uniform float uSweep;
  uniform float uFade;
  varying vec2 vUv;
  varying float vDepth;

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    float g = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 col = mix(vec3(g), tex.rgb, uSat) * uBright;

    // Pyöristetyt kulmat + hopeinen reunaviiva
    vec2 p = (vUv - 0.5) * vec2(16.0, 9.0);
    float d = sdRoundBox(p, vec2(8.0, 4.5), 0.45);
    float alpha = 1.0 - smoothstep(-0.02, 0.04, d);
    float rim = smoothstep(-0.16, -0.02, d) * alpha;
    col = mix(col, vec3(0.92), rim * 0.55);

    // Kiiltopyyhkäisy, joka kulkee paneelin yli
    float band = smoothstep(0.0, 0.06, 0.06 - abs(vUv.x + vUv.y * 0.35 - uSweep));
    col += band * 0.18;

    // Syvyyssumu mustaan ja häivytys aivan kameran edessä
    float fog = smoothstep(uFogNear, uFogFar, vDepth);
    col = mix(col, vec3(0.012), fog);
    alpha *= smoothstep(0.6, 3.5, vDepth) * uFade;

    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

/** Kaareva paneeli: tasogeometria taivutetaan tunnelin seinän muotoon. */
function makePanelGeometry(arc: number, segments: number) {
  const width = arc * RADIUS;
  const length = (width * 9) / 16;
  const geo = new THREE.PlaneGeometry(1, 1, segments, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5;
    const v = pos.getY(i) + 0.5;
    const a = (u - 0.5) * arc;
    // Kuvan yläreuna lähimpänä kameraa, jotta teksti ei ole peilikuvana
    pos.setXYZ(i, Math.sin(a) * RADIUS, Math.cos(a) * RADIUS, (v - 0.5) * length);
  }
  geo.computeVertexNormals();
  return geo;
}

function Panels({ tier, images, state, still }: Omit<Props, "onReady" | "active">) {
  const cfg = CONFIG[tier];
  const textures = useTexture(images);
  const rings = useRef<THREE.Group[]>([]);

  useMemo(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = tier === "high" ? 4 : 1;
      t.generateMipmaps = true;
    });
  }, [textures, tier]);

  const arc = ((Math.PI * 2) / cfg.perRing) * 0.86;
  const geometry = useMemo(() => makePanelGeometry(arc, cfg.segments), [arc, cfg.segments]);

  const phone = typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;
  const materials = useMemo(
    () =>
      textures.map(
        (t) =>
          new THREE.ShaderMaterial({
            uniforms: {
              uMap: { value: t },
              // Puhelimella värikkäämpi (pienet paneelit näyttävät muuten mustavalkoisilta), koneella hillitty hopeinen ilme
              uSat: { value: phone ? 0.85 : 0.55 },
              uBright: { value: phone ? 0.92 : 0.86 },
              uFogNear: { value: 10 },
              uFogFar: { value: 46 },
              uTime: { value: 0 },
              uSweep: { value: -1 },
              uFade: { value: 1 },
            },
            vertexShader: panelVertex,
            fragmentShader: panelFragment,
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
      ),
    [textures, phone],
  );

  useEffect(() => () => {
    geometry.dispose();
    materials.forEach((m) => m.dispose());
  }, [geometry, materials]);

  useFrame(({ clock }, dtRaw) => {
    const t = clock.elapsedTime;
    // Raskas ensimmäinen ruutu (tekstuurit, varjostimet) ei saa aiheuttaa nykäystä
    const dt = Math.min(dtRaw, 1 / 30);
    const p = state.current?.progress ?? 0;
    // Pyöriminen alkaa vasta näkyviin tultua ja kiihtyy pehmeästi täyteen vauhtiin
    const at = state.current?.revealedAt;
    const spin = at === undefined ? 0 : smooth(0, 1.2, (performance.now() - at) / 1000);
    rings.current.forEach((g, i) => {
      if (!g) return;
      const dir = i % 2 === 0 ? 1 : -1;
      // Hidas pyöriminen + skrollin vauhdittama kierto
      g.rotation.z += still ? 0 : dir * dt * 0.045 * spin;
      g.rotation.z += still ? 0 : dir * (p - (g.userData.lastP ?? p)) * 1.2;
      g.userData.lastP = p;
    });
    // Seinät himmenevät logon muodostuessa ja häipyvät lopetuksessa
    const fade = still ? 1 : wallFade(p);
    materials.forEach((m, i) => {
      m.uniforms.uFade.value = fade;
      m.uniforms.uTime.value = t;
      // Jokaisella näytöllä oma vaiheensa kiiltopyyhkäisyssä
      m.uniforms.uSweep.value = ((t * 0.18 + i * 0.37) % 2.2) - 0.4;
    });
  });

  let n = 0;
  return (
    <>
      {Array.from({ length: cfg.rings }, (_, r) => (
        <group
          key={r}
          ref={(el) => {
            if (el) rings.current[r] = el;
          }}
          position={[0, 0, -r * SPACING]}
          rotation={[0, 0, r * 0.6]}
        >
          {Array.from({ length: cfg.perRing }, (_, k) => {
            const mat = materials[n++ % materials.length];
            return (
              <mesh
                key={k}
                geometry={geometry}
                material={mat}
                rotation={[0, 0, (k / cfg.perRing) * Math.PI * 2]}
              />
            );
          })}
        </group>
      ))}
    </>
  );
}

function wallFade(p: number) {
  return (1 - 0.3 * smooth(TUNNEL.form, TUNNEL.arrive, p)) * (1 - smooth(TUNNEL.outro[0], TUNNEL.outro[1] - 0.03, p));
}

/* ---------------- Leijuvat partikkelit ---------------- */
const particleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uLength;
  uniform float uPixelRatio;
  uniform float uFade;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.z = mod(p.z + uTime * (0.4 + aSeed * 0.6), uLength) - uLength + 8.0;
    p.x += sin(uTime * 0.3 + aSeed * 12.0) * 0.25;
    p.y += cos(uTime * 0.25 + aSeed * 9.0) * 0.25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;
    gl_PointSize = (1.0 + aSeed * 2.2) * uPixelRatio * (24.0 / max(depth, 0.5));
    vAlpha = (1.0 - smoothstep(18.0, 60.0, depth)) * smoothstep(0.5, 3.0, depth)
      * (0.35 + 0.65 * abs(sin(uTime * 1.4 + aSeed * 30.0))) * uFade;
  }
`;
const particleFragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vec3(1.0), a * vAlpha * 0.85);
  }
`;

function Particles({ count, length, state }: { count: number; length: number; state: Props["state"] }) {
  const { gl } = useThree();
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(Math.random()) * RADIUS * 0.85;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = Math.random() * length;
      seed[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count, length]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uLength: { value: length },
          uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
          uFade: { value: 1 },
        },
        vertexShader: particleVertex,
        fragmentShader: particleFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [length, gl],
  );

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    material.uniforms.uFade.value = 1 - smooth(TUNNEL.outro[0], TUNNEL.outro[1] - 0.03, state.current?.progress ?? 0);
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

/* ---------------- Hehkuva rengas tunnelin päässä ---------------- */
function GlowRing({ z, state }: { z: number; state: Props["state"] }) {
  const ring = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Sprite>(null);
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    const grd = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "rgba(255,255,255,0.9)");
    grd.addColorStop(0.25, "rgba(220,225,235,0.35)");
    grd.addColorStop(0.6, "rgba(180,185,200,0.08)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    // Lopetuksessa rengas laajenee ohi ja sammuu
    const o = smooth(TUNNEL.outro[0], TUNNEL.outro[1] - 0.02, state.current?.progress ?? 0);
    const fade = 1 - o;
    if (ring.current) {
      ring.current.rotation.z = t * 0.2;
      const s = (1 + Math.sin(t * 1.2) * 0.02) * (1 + o * 0.8);
      ring.current.scale.setScalar(s);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = fade;
    }
    if (halo.current) {
      halo.current.scale.setScalar(1 + o * 0.8);
      (halo.current.material as THREE.MeshBasicMaterial).opacity = 0.08 * fade;
    }
    if (glow.current) glow.current.material.opacity = (0.75 + Math.sin(t * 1.2) * 0.15) * fade;
  });

  return (
    <group position={[0, 0, z]}>
      <mesh ref={ring}>
        <torusGeometry args={[RADIUS * 0.42, 0.03, 16, 160]} />
        <meshBasicMaterial color="#ffffff" transparent />
      </mesh>
      <mesh ref={halo}>
        <torusGeometry args={[RADIUS * 0.42, 0.22, 16, 160]} />
        <meshBasicMaterial color="#dfe3ec" transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <sprite ref={glow} scale={[RADIUS * 3.4, RADIUS * 3.4, 1]}>
        <spriteMaterial map={texture} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
    </group>
  );
}

/* ---------------- Kamera: sukellus tunneliin ---------------- */
function CameraRig({ state, ringZ, still, snap }: { state: Props["state"]; ringZ: number; still?: boolean; snap?: boolean }) {
  const { camera, size } = useThree();
  const base = useRef({ x: 0, y: 0 });
  useFrame((_, dt) => {
    const s = state.current;
    const p = still ? 0.12 : s?.progress ?? 0;
    // Kamera pysähtyy renkaan eteen niin, että rengas mahtuu myös kapealle näytölle
    const aspect = size.width / size.height;
    const tanHalf = Math.tan(((camera as THREE.PerspectiveCamera).fov * Math.PI) / 360);
    const stop = Math.max(9, (RADIUS * 0.42 * 1.18) / (tanHalf * aspect));
    const travel = START_Z - (ringZ + stop);
    const arrive = Math.min(1, p / TUNNEL.arrive);
    const targetZ = START_Z - arrive * travel;
    const k = still || snap ? 1 : 1 - Math.exp(-dt * 3.2);
    camera.position.z += (targetZ - camera.position.z) * k;
    // Parallaksi vaimenee logon kohdalla, jotta sitä on helppo osoittaa
    const calm = 1 - 0.7 * smooth(TUNNEL.form, TUNNEL.arrive, p);
    // Valmiiksi renderöidyissä kuvissa parallaksi tehdään siirtämällä kuvaa, joten kamera pysyy keskellä
    const tx = snap ? 0 : (s?.px ?? 0) * 0.6 * calm;
    const ty = snap ? 0 : (s?.py ?? 0) * 0.4 * calm;
    const kp = still || snap ? 1 : 1 - Math.exp(-dt * 2);
    base.current.x += (tx - base.current.x) * kp;
    base.current.y += (ty - base.current.y) * kp;
    // Pystynäytöllä rengas lasketaan hieman alemmas, jotta lause mahtuu sen yläpuolelle
    const lift = aspect < 0.8 ? stop * tanHalf * 0.2 * smooth(TUNNEL.form - 0.1, TUNNEL.arrive, p) : 0;
    camera.position.x = base.current.x;
    camera.position.y = base.current.y + lift;
    camera.lookAt(base.current.x * 0.3, base.current.y * 0.3 + lift, camera.position.z - 10);
  });
  return null;
}

/**
 * Ilmoittaa valmiudesta vasta, kun varjostimet on käännetty, tekstuurit siirretty näytönohjaimelle
 * ja ruudunpäivitys on tasaantunut – näin tunneli liikkuu sulavasti heti ensimmäisestä näkyvästä ruudusta.
 */
function Ready({ onReady }: { onReady?: () => void }) {
  const { gl, scene, camera } = useThree();
  const s = useRef({ done: false, compiled: false, start: 0, smooth: 0 });
  useFrame((_, dt) => {
    const r = s.current;
    if (r.done) return;
    if (!r.compiled) {
      r.compiled = true;
      r.start = performance.now();
      gl.compile(scene, camera);
      return;
    }
    r.smooth = dt < 0.034 ? r.smooth + 1 : 0;
    if (r.smooth >= 4 || performance.now() - r.start > 1500) {
      r.done = true;
      onReady?.();
    }
  });
  return null;
}

export default function TunnelScene({ state, tier, images, still, active = true, onReady, layer = "all", snap, capture }: Props) {
  const cfg = CONFIG[tier];
  const tunnelLength = cfg.rings * SPACING;
  // Rengas on heti viimeisen paneelirenkaan takana, joten seinät ympäröivät sitä lopussa
  const ringZ = -(cfg.rings - 1) * SPACING - 3.5;

  return (
    <Canvas
      dpr={cfg.dpr}
      frameloop={capture ? "never" : still ? "demand" : active ? "always" : "never"}
      camera={{ fov: 62, near: 0.1, far: 120, position: [0, 0, START_Z] }}
      gl={{
        antialias: capture || tier === "high",
        powerPreference: "high-performance",
        alpha: layer === "logo",
        preserveDrawingBuffer: !!capture,
      }}
      onCreated={({ gl }) => (layer === "logo" ? gl.setClearColor("#000000", 0) : gl.setClearColor("#050506"))}
      aria-hidden
    >
      {layer !== "logo" && (
        <>
          <Suspense fallback={null}>
            <Panels tier={tier} images={images} state={state} still={still} />
            <Ready onReady={onReady} />
          </Suspense>
          <Particles count={cfg.particles} length={tunnelLength + 20} state={state} />
          <GlowRing z={ringZ} state={state} />
        </>
      )}
      {layer === "logo" && <Ready onReady={onReady} />}
      {!still && layer !== "walls" && <TunnelLogo tier={tier} z={ringZ} state={state} />}
      <CameraRig state={state} ringZ={ringZ} still={still} snap={snap} />
    </Canvas>
  );
}
