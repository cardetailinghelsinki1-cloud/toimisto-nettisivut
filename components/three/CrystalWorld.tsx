"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Billboard, Edges, Sparkles } from "@react-three/drei";
import { DoubleSide, LatheGeometry, MathUtils, Vector2, Vector3, type Group } from "three";
import FrameLimit from "@/components/three/FrameLimit";
import { Glint, Glow, Lights, Orbit, Shards } from "@/components/three/HeroGlass";

/** Kameran tila, jota vierityslogiikka (CrystalJourney) päivittää ja kohtaus lukee joka ruudussa. */
export type JourneyState = {
  /** Kamerapolun kohta: 0 = ensimmäinen pysäkki … N-1 = timantin sisällä */
  k: number;
  /** Pieni liike pysäkin aikana (-0.5…0.5) */
  drift: number;
  /** Hiiri -1…1 */
  mx: number;
  my: number;
};

/** Etusivun kamerapolku: jokaisella pysäkillä kameran paikka ja katsepiste. Timantti on origossa. */
const HOME_STOPS: Stop[] = [
  { pos: [6, 1.4, 12], look: [-3.4, 0.4, 0] }, // Palvelut: timantti oikealla
  { pos: [-11, -0.6, 5.5], look: [3, 0, 0] }, // Prosessi: kierto vasemmalle, timantti vasemmalla
  { pos: [1.2, 11, 7.5], look: [0, -0.8, -1.6] }, // Hinnat: yläviistosta
  { pos: [-5, 2.4, -12], look: [3.4, 0.4, 0] }, // Työt: takaa
  { pos: [11, -2.6, 10], look: [-2.6, -0.3, 0] }, // Luvut: sivulta, timantti oikealla
  { pos: [0.4, 10, 3.2], look: [0, 0.6, 0] }, // UKK: kärjen yllä
];
const INSIDE: Stop = { pos: [0, 0.4, 0.05], look: [0, 0.3, -6] };

type Stop = { pos: [number, number, number]; look: [number, number, number] };

/**
 * Pysäkit osioiden määrän mukaan: etusivulla käsin sommiteltu polku, muilla sivuilla
 * kamera kiertää timanttia tasaisesti eri korkeuksilta, timantti vuorotellen oikealla ja vasemmalla.
 * Viimeisenä aina timantin sisus.
 */
export function makeStops(n: number, home: boolean): Stop[] {
  if (home && n === HOME_STOPS.length) return [...HOME_STOPS, INSIDE];
  const heights = [1.6, -1.2, 5.5, 0.4, -2.4, 3.2];
  const out: Stop[] = [];
  for (let i = 0; i < Math.max(1, n); i++) {
    const a = 0.75 + i * 1.25, r = 13;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    // Katsepiste sivuun kameran oikealle tai vasemmalle puolelle -> timantti ruudun reunalla
    const side = i % 2 ? 1 : -1, px = -Math.sin(a) * 3.2 * side, pz = Math.cos(a) * 3.2 * side;
    out.push({ pos: [x, heights[i % heights.length], z], look: [px, heights[i % heights.length] * 0.15, pz] });
  }
  return [...out, INSIDE];
}

function Scene({ state, tier, STOPS }: { state: React.RefObject<JourneyState>; tier: "high" | "low"; STOPS: Stop[] }) {
  const camera = useThree((s) => s.camera);
  const tilt = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const start = useRef(0);
  const look = useMemo(() => new Vector3(), []);
  const tmp = useMemo(() => new Vector3(), []);

  // Pysäkit napakoordinaatteina (etäisyys, kulma, korkeus): kamera kiertää timantin ympäri
  // kaarena eikä oikaise sen läpi pysäkiltä toiselle
  const polar = useMemo(() => {
    const out: { r: number; a: number; y: number }[] = [];
    STOPS.forEach((s, i) => {
      const r = Math.hypot(s.pos[0], s.pos[2]);
      let a = Math.atan2(s.pos[2], s.pos[0]);
      if (i > 0 && r > 0.5) {
        // Lyhin kiertosuunta edelliseen nähden
        const prev = out[i - 1].a;
        while (a - prev > Math.PI) a -= Math.PI * 2;
        while (a - prev < -Math.PI) a += Math.PI * 2;
      } else if (i > 0) a = out[i - 1].a;
      out.push({ r, a, y: s.pos[1] });
    });
    return out;
  }, [STOPS]);

  // Sama logon timantti kuin alasivujen heroissa (kahdeksan fasettia, litteä varjostus)
  const gem = useMemo(() => {
    const g = new LatheGeometry([new Vector2(0, -1.12), new Vector2(0.86, 0), new Vector2(0, 1.12)], 8).toNonIndexed();
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame(({ clock }, dt) => {
    const s = state.current;
    if (!s) return;
    if (!start.current) start.current = clock.elapsedTime;
    const d = Math.min(dt, 0.05);
    const kk = MathUtils.clamp(s.k, 0, STOPS.length - 1);
    const i0 = Math.min(Math.floor(kk), STOPS.length - 2), f = kk - i0;
    const p0 = polar[i0], p1 = polar[i0 + 1];
    // Kaari: etäisyys pysyy kierron aikana vähintään timantin kiertoratojen ulkopuolella
    const rr = MathUtils.lerp(p0.r, p1.r, f) + (p1.r > 0.5 ? Math.sin(f * Math.PI) * 2.5 : 0);
    const aa = MathUtils.lerp(p0.a, p1.a, f);
    tmp.set(Math.cos(aa) * rr, MathUtils.lerp(p0.y, p1.y, f), Math.sin(aa) * rr);
    // Pysäkillä kamera kiertää hitaasti vähän eteenpäin (ei pysähdy kokonaan)
    const ang = s.drift * 0.16;
    const c = Math.cos(ang), sn = Math.sin(ang);
    const x = tmp.x * c - tmp.z * sn, z = tmp.x * sn + tmp.z * c;
    const inside = MathUtils.smoothstep(s.k, STOPS.length - 2, STOPS.length - 1);
    const par = 0.4 * (1 - inside);
    camera.position.set(x + s.mx * par, tmp.y - s.my * par * 0.6, z);
    const l0 = STOPS[i0].look, l1 = STOPS[i0 + 1].look;
    look.set(MathUtils.lerp(l0[0], l1[0], f), MathUtils.lerp(l0[1], l1[1], f), MathUtils.lerp(l0[2], l1[2], f));
    camera.lookAt(look);

    // Timantti pyörii (nopeammin pysäkkien välillä) ja kääntyy hiiren mukaan kuten heroissa
    if (spin.current) spin.current.rotation.y += d * (0.32 + Math.abs(s.k - Math.round(s.k)) * 1.2);
    if (tilt.current) {
      tilt.current.rotation.x = MathUtils.damp(tilt.current.rotation.x, s.my * 0.3, 2.5, d);
      tilt.current.rotation.z = MathUtils.damp(tilt.current.rotation.z, -s.mx * 0.2, 2.5, d);
    }
  });

  return (
    <group scale={1.25}>
      <Billboard>
        <Glow size={5.2} z={-0.6} base={0.2} pulse={0.05} />
      </Billboard>
      <group ref={tilt}>
        <group ref={spin} rotation={[0, 0.6, 0]} scale={1.22}>
          <mesh geometry={gem}>
            {/* Kaksipuolinen, jotta timantin sisään sukellettaessa fasetit näkyvät sisältäpäin */}
            <meshPhysicalMaterial metalness={1} roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} color="#ffffff" side={DoubleSide} />
            <Edges threshold={20} color="#ffffff" transparent opacity={0.6} />
          </mesh>
        </group>
        <Billboard position={[0, 1.12 * 1.22, 0]}>
          <Glint start={start} still={false} position={[0, 0, 0.05]} />
        </Billboard>
      </group>
      <Orbit radius={1.85} tilt={[1.25, 0.2, 0.35]} speed={0.55} phase={0} ring={false} />
      <Orbit radius={2.1} tilt={[1.4, -0.35, -0.5]} speed={-0.38} phase={2.4} ring={false} />
      {tier === "high" && <Orbit radius={1.6} tilt={[0.9, 0.6, 1.2]} speed={0.7} phase={4.1} ring={false} />}
      <Shards count={tier === "high" ? 12 : 7} gem={gem} />
      <Sparkles count={tier === "high" ? 90 : 40} scale={[4.4, 4.4, 2.5]} size={2.2} speed={0.25} opacity={0.55} noise={0.6} color="#ffffff" />
    </group>
  );
}

/** Etusivun timanttimatkan 3D-kohtaus (vain tietokoneella). */
export default function CrystalWorld({
  state,
  tier,
  active,
  onReady,
  sections,
  home,
}: {
  state: React.RefObject<JourneyState>;
  tier: "high" | "low";
  active: boolean;
  onReady: () => void;
  sections: number;
  home: boolean;
}) {
  const stops = useMemo(() => makeStops(sections, home), [sections, home]);
  return (
    <Canvas
      // Taustaelementti: matalampi tarkkuus ja 30 ruutua sekunnissa riittävät
      dpr={tier === "high" ? [1, 1.25] : [1, 1]}
      frameloop={active ? "demand" : "never"}
      camera={{ position: stops[0].pos, fov: 40, near: 0.05, far: 200 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl, scene, camera }) =>
        requestAnimationFrame(() => {
          // Varjostimet käännetään heti (latausruudun aikana), ei vasta kun kristalli tulee näkyviin
          gl.compile(scene, camera);
          setTimeout(onReady, 300);
        })
      }
      aria-hidden
    >
      <FrameLimit active={active} />
      <Lights />
      <Scene state={state} tier={tier} STOPS={stops} />
    </Canvas>
  );
}
