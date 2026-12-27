"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  EdgesGeometry,
  LatheGeometry,
  MathUtils,
  Plane,
  Vector2,
  Vector3,
  type Group,
  type LineSegments,
  type PerspectiveCamera,
  type Points,
  type ShaderMaterial,
} from "three";
import { Lights } from "@/components/three/HeroGlass";

/** Latauksen tila: Preloader päivittää, kohtaus lukee joka ruudussa. */
export type LoadState = { p: number; phase: "load" | "flash" | "exit"; at: number };

const H = 1.12; // timantin puolikorkeus
const R = 0.86; // vyön säde
const SIDES = 8;

const glowFrag = /* glsl */ `varying vec2 vUv; uniform float uOpacity;
  void main(){ float d = length(vUv - .5) * 2.; float a = pow(max(0., 1. - d), 2.4); gl_FragColor = vec4(vec3(1.), a * uOpacity); }`;
const rayFrag = /* glsl */ `varying vec2 vUv; uniform float uOpacity;
  void main(){ float x = 1. - abs(vUv.x - .5) * 2.; float y = 1. - abs(vUv.y - .5) * 2.;
    gl_FragColor = vec4(vec3(1.), pow(x, 7.) * pow(y, 1.4) * uOpacity); }`;
const vert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;

/** Pöly: pisteet kiertävät kaukana ja imeytyvät timanttiin latauksen edetessä; lopussa ne syöksyvät ohi. */
const dustVert = /* glsl */ `
  attribute vec3 aDir; attribute float aSeed;
  uniform float uP; uniform float uT; uniform float uExit;
  varying float vA;
  void main(){
    float r0 = 4.5 + aSeed * 5.;
    float pull = smoothstep(0., 1., clamp(uP * 1.15 - aSeed * .25, 0., 1.));
    float r = mix(r0, 1.05 + aSeed * .35, pull);
    float ang = uT * (.25 + aSeed * .5) + aSeed * 40.;
    vec3 d = aDir;
    float c = cos(ang), s = sin(ang);
    d.xz = mat2(c, -s, s, c) * d.xz;
    vec3 p = d * r;
    p *= 1. + uExit * uExit * 14.;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.4 + aSeed * 2.2) * (6. / -mv.z) * (1. + uExit * 2.);
    vA = (.25 + .75 * pull) * (1. - uExit * .6);
  }`;
const dustFrag = /* glsl */ `varying float vA;
  void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; gl_FragColor = vec4(vec3(1.), pow(1. - d, 2.) * vA); }`;

function Scene({ state, onReady }: { state: React.RefObject<LoadState>; onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const spin = useRef<Group>(null);
  const ring = useRef<LineSegments>(null);
  const glowMat = useRef<ShaderMaterial>(null);
  const rayMats = useRef<(ShaderMaterial | null)[]>([]);
  const rays = useRef<Group>(null);
  const dust = useRef<Points>(null);
  const clip = useMemo(() => new Plane(new Vector3(0, -1, 0), -H), []);
  const look = useMemo(() => new Vector3(), []);
  const ready = useRef(false);

  useEffect(() => {
    gl.localClippingEnabled = true;
    // Latausruudun poistuessa WebGL-konteksti vapautetaan heti, ettei se vie puhelimen
    // näytönohjaimelta tehoa heron 3D-timantilta
    return () => {
      gl.dispose();
      gl.forceContextLoss();
    };
  }, [gl]);

  const gem = useMemo(() => {
    const g = new LatheGeometry([new Vector2(0, -H), new Vector2(R, 0), new Vector2(0, H)], SIDES).toNonIndexed();
    g.computeVertexNormals();
    return g;
  }, []);
  const edges = useMemo(() => new EdgesGeometry(gem, 20), [gem]);
  // Täyttörajan valorengas: kahdeksankulmio samassa asennossa kuin timantin fasetit
  const ringGeo = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i < SIDES; i++) {
      const a = (i / SIDES) * Math.PI * 2, b = ((i + 1) / SIDES) * Math.PI * 2;
      pts.push(Math.sin(a), 0, Math.cos(a), Math.sin(b), 0, Math.cos(b));
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(pts), 3));
    return g;
  }, []);
  const dustGeo = useMemo(() => {
    const n = 900;
    const dir = new Float32Array(n * 3), seed = new Float32Array(n), pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      dir.set([s * Math.cos(t), u * 0.75, s * Math.sin(t)], i * 3);
      seed[i] = Math.random();
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("aDir", new BufferAttribute(dir, 3));
    g.setAttribute("aSeed", new BufferAttribute(seed, 1));
    return g;
  }, []);
  const dustUniforms = useMemo(() => ({ uP: { value: 0 }, uT: { value: 0 }, uExit: { value: 0 } }), []);
  const glowUniforms = useMemo(() => ({ uOpacity: { value: 0 } }), []);
  const rayUniforms = useMemo(() => [0, 1, 2].map(() => ({ uOpacity: { value: 0 } })), []);

  useFrame(({ clock }, dt) => {
    const st = state.current;
    if (!st) return;
    const t = clock.elapsedTime;
    const now = performance.now();
    const p = st.p;
    const sinceFlash = st.phase === "load" ? 0 : (now - st.at) / 1000;
    const exit = st.phase === "exit" ? Math.min(1, sinceFlash / 1.1) : 0;
    const flash = st.phase === "load" ? 0 : Math.max(0, 1 - Math.abs(sinceFlash - 0.18) / 0.5);

    // Täyttö alhaalta ylös: leikkaustaso nousee latauksen mukaan
    const level = -H + 2 * H * p;
    clip.constant = st.phase === "load" ? level : H + 1;
    if (ring.current) {
      const r = R * Math.max(0, 1 - Math.abs(level) / H);
      ring.current.position.y = level;
      ring.current.scale.set(r, 1, r);
      ring.current.visible = st.phase === "load" && p > 0.01 && p < 0.995;
    }

    // Pyöriminen kiihtyy latauksen edetessä ja räjähtää lopussa
    if (spin.current) {
      spin.current.rotation.y += dt * (0.35 + p * 0.9 + exit * 6);
      spin.current.rotation.x = Math.sin(t * 0.6) * 0.08;
    }
    if (glowMat.current) glowMat.current.uniforms.uOpacity.value = 0.12 + p * 0.35 + flash * 0.9;
    rayMats.current.forEach((m) => m && (m.uniforms.uOpacity.value = flash * 1.2));
    if (rays.current) {
      rays.current.scale.setScalar(0.3 + flash * 1.6);
      rays.current.rotation.z = t * 0.5;
    }
    dustUniforms.uP.value = p;
    dustUniforms.uT.value = t;
    dustUniforms.uExit.value = exit;

    // Kamera: kevyt huojunta, lopussa sukellus timantin läpi
    const e = exit * exit * (3 - 2 * exit);
    camera.position.set(Math.sin(t * 0.3) * 0.25 * (1 - e), 0.35 * (1 - e), MathUtils.lerp(6.2 - p * 0.6, -0.2, e));
    camera.fov = MathUtils.lerp(34, 80, e);
    camera.updateProjectionMatrix();
    camera.lookAt(look.set(0, 0, -2 * e));

    if (!ready.current) {
      ready.current = true;
      requestAnimationFrame(onReady);
    }
  });

  return (
    <>
      <Lights />
      <points ref={dust} geometry={dustGeo} frustumCulled={false}>
        <shaderMaterial args={[{ vertexShader: dustVert, fragmentShader: dustFrag, uniforms: dustUniforms }]} transparent depthWrite={false} blending={AdditiveBlending} />
      </points>
      <mesh position={[0, 0, -1.2]}>
        <planeGeometry args={[7, 7]} />
        <shaderMaterial ref={glowMat} args={[{ vertexShader: vert, fragmentShader: glowFrag, uniforms: glowUniforms }]} transparent depthWrite={false} blending={AdditiveBlending} />
      </mesh>
      <group ref={spin} scale={0.82}>
        {/* Ääriviivat näkyvät koko ajan, kromi täyttyy niiden sisään */}
        <lineSegments geometry={edges}>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.28} />
        </lineSegments>
        <mesh geometry={gem}>
          <meshPhysicalMaterial metalness={1} roughness={0.1} clearcoat={1} clearcoatRoughness={0.05} color="#ffffff" side={DoubleSide} clippingPlanes={[clip]} />
        </mesh>
        <lineSegments geometry={edges}>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.85} clippingPlanes={[clip]} />
        </lineSegments>
        <lineSegments ref={ring} geometry={ringGeo}>
          <lineBasicMaterial color="#ffffff" transparent opacity={1} blending={AdditiveBlending} />
        </lineSegments>
      </group>
      {/* Välähdys kärjessä */}
      <group ref={rays} position={[0, H * 0.82, 0.6]}>
        {[0, Math.PI / 2, Math.PI / 4].map((r, i) => (
          <mesh key={i} rotation-z={r}>
            <planeGeometry args={[i === 2 ? 1.6 : 3.4, 0.09]} />
            <shaderMaterial
              ref={(m) => {
                rayMats.current[i] = m;
              }}
              args={[{ vertexShader: vert, fragmentShader: rayFrag, uniforms: rayUniforms[i] }]}
              transparent
              depthWrite={false}
              blending={AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

export default function PreloaderGem({ state, onReady, small }: { state: React.RefObject<LoadState>; onReady: () => void; small: boolean }) {
  return (
    <Canvas
      dpr={small ? [1, 1.5] : [1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0.35, 6.2], fov: 34, near: 0.05, far: 60 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Scene state={state} onReady={onReady} />
    </Canvas>
  );
}
