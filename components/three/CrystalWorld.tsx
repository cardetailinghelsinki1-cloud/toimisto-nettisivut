"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Billboard, Edges, Environment, Lightformer } from "@react-three/drei";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  DoubleSide,
  LatheGeometry,
  MathUtils,
  Vector2,
  Vector3,
  type Group,
  type Mesh,
  type MeshPhysicalMaterial,
  type ShaderMaterial,
} from "three";

/** Kameran tila, jota vierityslogiikka (CrystalJourney) päivittää ja kohtaus lukee joka ruudussa. */
export type JourneyState = {
  /** Kamerapolun kohta: 0 = ensimmäinen pysäkki … N-1 = kristallin sisällä */
  k: number;
  /** Pieni liike pysäkin aikana (-0.5…0.5) */
  drift: number;
  /** Hiiri -1…1 */
  mx: number;
  my: number;
};

/** Kamerapolku: jokaisella pysäkillä kameran paikka ja katsepiste. Kristalli on origossa. */
const STOPS: { pos: [number, number, number]; look: [number, number, number] }[] = [
  { pos: [6.5, 1.6, 9.5], look: [-2.6, 0.6, 0] }, // Palvelut: kristalli oikealla edessä
  { pos: [-8.5, -0.8, 4.5], look: [2.2, 0, 0] }, // Prosessi: kierto vasemmalle, kristalli vasemmalla
  { pos: [1.2, 9.5, 6.5], look: [0, -0.6, -1.4] }, // Hinnat: yläviistosta
  { pos: [-4, 2.4, -10], look: [2.8, 0.4, 0] }, // Työt: takaa
  { pos: [5.2, -2.4, 5.4], look: [-0.6, -0.4, 0] }, // Luvut: lähellä fasettia
  { pos: [0.4, 7.2, 2.6], look: [0, 0.8, 0] }, // UKK: kärjen yllä
  { pos: [0, 0.6, 0.05], look: [0, 0.4, -6] }, // Kristallin sisällä
];

const glowShader = {
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: /* glsl */ `varying vec2 vUv; uniform float uOpacity;
    void main(){ float d = length(vUv - .5) * 2.; float a = pow(max(0., 1. - d), 2.4); gl_FragColor = vec4(vec3(1.), a * uOpacity); }`,
};

function Glow({ size, opacity }: { size: number; opacity: React.RefObject<number> }) {
  const mat = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uOpacity: { value: 0 } }), []);
  useFrame(({ clock }) => {
    if (mat.current) mat.current.uniforms.uOpacity.value = (opacity.current ?? 0) * (1 + Math.sin(clock.elapsedTime * 0.8) * 0.08);
  });
  return (
    <Billboard>
      <mesh>
        <planeGeometry args={[size, size]} />
        <shaderMaterial ref={mat} args={[{ ...glowShader, uniforms }]} transparent depthWrite={false} blending={AdditiveBlending} />
      </mesh>
    </Billboard>
  );
}

/** Tähtikenttä kaukana kristallin ympärillä. */
function Stars({ count }: { count: number }) {
  const geo = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Tasainen jakauma pallonkuorelle 25–90 yksikön päähän
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = 25 + Math.random() * 65;
      const s = Math.sqrt(1 - u * u);
      p.set([Math.cos(a) * s * r, u * r, Math.sin(a) * s * r], i * 3);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(p, 3));
    return g;
  }, [count]);
  return (
    <points geometry={geo}>
      <pointsMaterial size={0.16} sizeAttenuation color="#ffffff" transparent opacity={0.75} depthWrite={false} />
    </points>
  );
}

/** Pienet lasisirpaleet kiertävät kristallia eri etäisyyksillä. */
function Shards({ count, gem }: { count: number; gem: BufferGeometry }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        r: 3.2 + ((i * 0.37) % 1) * 3.4,
        y: (((i * 0.61) % 1) - 0.5) * 7,
        a: (i / count) * Math.PI * 2,
        speed: (0.05 + ((i * 0.23) % 1) * 0.08) * (i % 3 === 0 ? -1 : 1),
        s: 0.07 + ((i * 0.41) % 1) * 0.12,
        spin: 0.3 + ((i * 0.17) % 1) * 0.9,
      })),
    [count],
  );
  const refs = useRef<(Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    items.forEach((it, i) => {
      const m = refs.current[i];
      if (!m) return;
      const a = it.a + t * it.speed;
      m.position.set(Math.cos(a) * it.r, it.y + Math.sin(t * 0.4 + i) * 0.15, Math.sin(a) * it.r);
      m.rotation.set(t * it.spin, t * it.spin * 0.7, 0);
    });
  });
  return (
    <>
      {items.map((it, i) => (
        <mesh key={i} geometry={gem} scale={it.s} ref={(m) => { refs.current[i] = m; }}>
          <meshPhysicalMaterial metalness={1} roughness={0.1} clearcoat={1} color="#ffffff" />
        </mesh>
      ))}
    </>
  );
}

/** Ohuet kiertoradat kristallin ympärillä. */
function Ring({ r, tilt, speed }: { r: number; tilt: [number, number, number]; speed: number }) {
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.z += dt * speed;
  });
  return (
    <group rotation={tilt}>
      <group ref={g}>
        <mesh>
          <torusGeometry args={[r, 0.008, 6, 260]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.14} depthWrite={false} />
        </mesh>
        <mesh position={[r, 0, 0]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
}

function Scene({ state, tier }: { state: React.RefObject<JourneyState>; tier: "high" | "low" }) {
  const camera = useThree((s) => s.camera);
  const crystal = useRef<Group>(null);
  const shell = useRef<MeshPhysicalMaterial>(null);
  const glow = useRef(0.35);
  const look = useMemo(() => new Vector3(), []);
  const tmp = useMemo(() => new Vector3(), []);

  const curves = useMemo(
    () => ({
      pos: new CatmullRomCurve3(STOPS.map((s) => new Vector3(...s.pos)), false, "centripetal"),
      look: new CatmullRomCurve3(STOPS.map((s) => new Vector3(...s.look)), false, "centripetal"),
    }),
    [],
  );

  // Kristalli: pitkä kahdeksanfasettinen lasipylväs, jonka päissä on logon timantin kärjet
  const tower = useMemo(() => {
    const g = new LatheGeometry([new Vector2(0, -3.6), new Vector2(1.25, -1.5), new Vector2(1.25, 1.7), new Vector2(0, 3.6)], 8).toNonIndexed();
    g.computeVertexNormals();
    return g;
  }, []);
  const gem = useMemo(() => {
    const g = new LatheGeometry([new Vector2(0, -1.12), new Vector2(0.86, 0), new Vector2(0, 1.12)], 8).toNonIndexed();
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame(({ clock }, dt) => {
    const s = state.current;
    if (!s) return;
    const d = Math.min(dt, 0.05);
    const t = MathUtils.clamp(s.k / (STOPS.length - 1), 0, 1);
    curves.pos.getPoint(t, tmp);
    // Pysäkillä kamera kiertää hitaasti vähän eteenpäin (ei pysähdy kokonaan)
    const ang = s.drift * 0.16;
    const c = Math.cos(ang), sn = Math.sin(ang);
    const x = tmp.x * c - tmp.z * sn, z = tmp.x * sn + tmp.z * c;
    // Hiiri siirtää kameraa kevyesti (sisällä vähemmän)
    const inside = MathUtils.smoothstep(s.k, STOPS.length - 2, STOPS.length - 1);
    const par = 0.5 * (1 - inside);
    camera.position.set(x + s.mx * par, tmp.y - s.my * par * 0.6, z);
    curves.look.getPoint(t, look);
    camera.lookAt(look);

    // Kristalli pyörii hitaasti itsekseen
    if (crystal.current) crystal.current.rotation.y += d * 0.06;
    // Sisällä kuori muuttuu läpikuultavammaksi ja ydin hehkuu
    if (shell.current) shell.current.opacity = MathUtils.lerp(0.5, 0.24, inside);
    glow.current = 0.32 + inside * 0.5 + Math.sin(clock.elapsedTime * 0.5) * 0.02;
  });

  return (
    <>
      <Stars count={tier === "high" ? 2600 : 1200} />
      <group ref={crystal}>
        <mesh geometry={tower}>
          <meshPhysicalMaterial
            ref={shell}
            metalness={0.85}
            roughness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.04}
            color="#ffffff"
            transparent
            opacity={0.5}
            side={DoubleSide}
            depthWrite={false}
          />
          <Edges threshold={15} color="#ffffff" transparent opacity={0.42} />
        </mesh>
        {/* Hehkuva ydin */}
        <mesh geometry={tower} scale={[0.32, 0.6, 0.32]}>
          <meshBasicMaterial color="#ffffff" transparent opacity={0.18} blending={AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
      <Glow size={9} opacity={glow} />
      <Ring r={4.2} tilt={[1.35, 0.15, 0.3]} speed={0.12} />
      <Ring r={5.6} tilt={[1.5, -0.4, -0.5]} speed={-0.08} />
      {tier === "high" && <Ring r={3.4} tilt={[0.95, 0.6, 1.1]} speed={0.16} />}
      <Shards count={tier === "high" ? 26 : 14} gem={gem} />
    </>
  );
}

/** Studiovalot heijastuksiin: kapeita valojuovia mustaa taustaa vasten, jotta fasetit välähtelevät. */
function Lights() {
  const strips = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);
  return (
    <Environment resolution={256} frames={1}>
      {strips.map((a, i) => (
        <Lightformer
          key={i}
          form="rect"
          intensity={i % 2 ? 1.1 : 2.1}
          position={[Math.sin(a) * 9, (i % 3) - 1, Math.cos(a) * 9]}
          rotation-y={a + Math.PI}
          scale={[0.25 + (i % 3) * 0.1, 14, 1]}
        />
      ))}
      <Lightformer form="rect" intensity={2.5} position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[14, 0.4, 1]} />
      <Lightformer form="rect" intensity={0.12} position={[0, 0, -12]} scale={[40, 40, 1]} />
    </Environment>
  );
}

/** Etusivun kristallimatkan 3D-kohtaus (vain tietokoneella). */
export default function CrystalWorld({ state, tier, active, onReady }: { state: React.RefObject<JourneyState>; tier: "high" | "low"; active: boolean; onReady: () => void }) {
  return (
    <Canvas
      dpr={tier === "high" ? [1, 1.6] : [1, 1.2]}
      frameloop={active ? "always" : "never"}
      camera={{ position: STOPS[0].pos, fov: 40, near: 0.05, far: 200 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
      onCreated={() => requestAnimationFrame(onReady)}
      aria-hidden
    >
      <Lights />
      <Scene state={state} tier={tier} />
    </Canvas>
  );
}

export const STOP_COUNT = STOPS.length;
