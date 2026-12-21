"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Environment, Lightformer } from "@react-three/drei";
import { LatheGeometry, MathUtils, Vector2, type Group } from "three";

export type HeroArtKind = "diamond" | "ring";

type Props = { kind: HeroArtKind; tier: "high" | "low"; still: boolean };

/** Hiiren sijainti -1…1 koko ikkunan suhteen (canvas ei itse ota hiirtä vastaan). */
function usePointer() {
  const p = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      p.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      p.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return p;
}

function Glass({ kind, still }: Omit<Props, "tier">) {
  const tilt = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const pointer = usePointer();
  // Logon timantti 3D:nä: kahdeksan fasettia kruunussa ja paviljongissa (litteä varjostus)
  const gem = useMemo(() => {
    const g = new LatheGeometry([new Vector2(0, -1.12), new Vector2(0.86, 0), new Vector2(0, 1.12)], 8).toNonIndexed();
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame((_, dt) => {
    const t = tilt.current;
    const s = spin.current;
    if (!t || !s || still) return;
    const d = Math.min(dt, 0.05);
    // Hidas pyöriminen oman akselin ympäri
    if (kind === "diamond") s.rotation.y += d * 0.32;
    else {
      s.rotation.x += d * 0.22;
      s.rotation.y += d * 0.3;
    }
    // Hiiri kallistaa kevyesti
    t.rotation.x = MathUtils.damp(t.rotation.x, pointer.current.y * 0.22, 2.5, d);
    t.rotation.z = MathUtils.damp(t.rotation.z, -pointer.current.x * 0.14, 2.5, d);
  });

  // Tumma, peilaava lasi: pinnat välähtävät valojuovissa pyöriessään (ei raskasta läpinäkyvyyslaskentaa)
  const material = (
    <meshPhysicalMaterial metalness={1} roughness={kind === "ring" ? 0.08 : 0.12} clearcoat={1} clearcoatRoughness={0.05} color="#ffffff" />
  );

  return (
    <group ref={tilt} rotation={kind === "ring" ? [0.5, 0, 0.2] : [0, 0, 0]}>
      <group ref={spin} rotation={kind === "diamond" ? [0, 0.6, 0] : [0.4, 0.2, 0]}>
        {kind === "diamond" ? (
          <mesh geometry={gem}>
            {material}
            <Edges threshold={20} color="#ffffff" transparent opacity={0.55} />
          </mesh>
        ) : (
          <mesh>
            <torusGeometry args={[0.82, 0.3, 64, 160]} />
            {material}
          </mesh>
        )}
      </group>
    </group>
  );
}

/** Studiovalot heijastuksiin: kehä kapeita valojuovia mustaa taustaa vasten, jotta pyörivät pinnat välähtelevät. */
function Lights() {
  const strips = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);
  return (
    <Environment resolution={256} frames={1}>
      {strips.map((a, i) => (
        <Lightformer
          key={i}
          form="rect"
          intensity={i % 2 ? 1.6 : 3}
          position={[Math.sin(a) * 6, (i % 3) - 1, Math.cos(a) * 6]}
          rotation-y={a + Math.PI}
          scale={[0.18 + (i % 3) * 0.08, 9, 1]}
        />
      ))}
      <Lightformer form="rect" intensity={2.5} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 0.3, 1]} />
      <Lightformer form="ring" intensity={1.2} position={[-2, 2, 6]} scale={1.4} />
      <Lightformer form="rect" intensity={0.12} position={[0, 0, -8]} scale={[30, 30, 1]} />
    </Environment>
  );
}

/** Alasivujen heron 3D-lasiesine. Piirretään vain, kun hero on näkyvissä. */
export default function HeroGlass({ kind, tier, still }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={box}
      className={`absolute inset-0 transition-opacity duration-[1600ms] ease-out ${shown ? "opacity-100" : "opacity-0"}`}
    >
      <Canvas
        dpr={tier === "high" ? [1, 1.75] : [1, 1.25]}
        frameloop={still ? "demand" : visible ? "always" : "never"}
        camera={{ position: [0, 0, 5.6], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
        onCreated={() => requestAnimationFrame(() => setShown(true))}
        aria-hidden
      >
        <Lights />
        <Glass kind={kind} still={still} />
      </Canvas>
    </div>
  );
}
