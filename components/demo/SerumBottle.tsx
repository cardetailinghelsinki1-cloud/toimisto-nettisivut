"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { CanvasTexture, LatheGeometry, SRGBColorSpace, Vector2, type Group } from "three";

/*
 * Esimerkkisivuston 3D-tuotepullo: meripihkalasinen pipettipullo, jonka etiketissä on
 * Iltakaste-seerumin tekstit. Pullo pyörii akselinsa ympäri, kun näkymä on aktiivinen.
 * Etiketti piirretään canvasiin, joten teksti pysyy terävänä kaikista kulmista.
 */

/** Sivuston fonttien todelliset nimet (next/font antaa ne CSS-muuttujina) */
function fam(v: string, fallback: string) {
  const f = getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  return f ? `${f}, ${fallback}` : fallback;
}

function labelTexture() {
  const serif = fam("--font-instrument-serif", "serif");
  const sans = fam("--font-inter-tight", "sans-serif");
  const mono = fam("--font-jetbrains-mono", "monospace");
  const w = 1024;
  const h = 420;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#efe6d8";
  g.fillRect(0, 0, w, h);
  // Hento paperin kuvio
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(120,95,70,${Math.random() * 0.05})`;
    g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
  }
  // Etupuoli (keskellä tekstuuria = pullon etupuoli)
  const cx = w / 2;
  g.textAlign = "center";
  g.fillStyle = "#2d241e";
  g.font = `500 26px ${sans}`;
  g.fillText("H O I T O L A", cx, 92);
  g.font = `92px ${serif}`;
  g.fillText("Iltakaste", cx, 186);
  g.fillStyle = "#b5694c";
  g.fillRect(cx - 34, 214, 68, 3);
  g.fillStyle = "#2d241e";
  g.font = `500 27px ${sans}`;
  g.fillText("Kosteuttava kasvoseerumi", cx, 266);
  g.fillStyle = "#85766a";
  g.font = `400 22px ${sans}`;
  g.fillText("Hydrating face serum", cx, 302);
  g.font = `500 22px ${mono}`;
  g.fillText("30 ml · 1 fl oz", cx, 360);
  // Takapuolen pientä tekstiä (näkyy, kun pullo kääntyy)
  g.textAlign = "left";
  g.fillStyle = "#85766a";
  g.font = `400 15px ${sans}`;
  const side = ["Ainesosat: Aqua, Glycerin,", "Sodium Hyaluronate,", "Niacinamide, Panthenol.", "", "Levitä 2–3 tippaa", "puhdistetulle iholle", "aamuin ja illoin.", "", "Valmistettu Suomessa"];
  side.forEach((t, i) => g.fillText(t, 36, 96 + i * 26));
  side.forEach((t, i) => g.fillText(t, w - 230, 96 + i * 26));
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function lathe(points: [number, number][], seg = 64) {
  return new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), seg);
}

function Bottle({ spin, lite }: { spin: boolean; lite: boolean }) {
  const group = useRef<Group>(null);
  const label = useMemo(() => labelTexture(), []);
  // Lasirunko: pyöreä olka ja kapea kaula
  const glass = useMemo(
    () =>
      lathe([
        [0, -1.2], [0.62, -1.2], [0.7, -1.16], [0.72, -1.08], [0.72, 0.42], [0.69, 0.56], [0.6, 0.7],
        [0.42, 0.8], [0.27, 0.86], [0.25, 0.92], [0.25, 1.06], [0, 1.06],
      ]),
    [],
  );
  const bulb = useMemo(
    () =>
      lathe([
        [0, 1.47], [0.15, 1.47], [0.15, 1.56], [0.13, 1.62], [0.17, 1.7], [0.21, 1.8], [0.215, 1.9], [0.2, 2.0], [0.15, 2.08], [0.08, 2.12], [0, 2.13],
      ]),
    [],
  );
  useEffect(() => () => label.dispose(), [label]);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    if (spin) g.rotation.y += dt * 0.9;
  });

  return (
    <group ref={group} position={[0, -0.25, 0]}>
      {/* Lasi */}
      <mesh geometry={glass} castShadow>
        {lite ? (
          // Kevyt versio puhelimelle: ei läpäisevää lasia (vaatii ylimääräisen renderöintikierroksen)
          <meshPhysicalMaterial color="#6b2f0e" roughness={0.07} clearcoat={1} clearcoatRoughness={0.05} transparent opacity={0.95} />
        ) : (
          <meshPhysicalMaterial color="#8a3f12" roughness={0.06} metalness={0} clearcoat={1} clearcoatRoughness={0.04} transmission={0.55} thickness={1.4} ior={1.5} attenuationColor="#5a2408" attenuationDistance={0.6} />
        )}
      </mesh>
      {/* Seerumi sisällä: hieman vaaleampi sävy pohjalla */}
      <mesh position={[0, -0.75, 0]}>
        <cylinderGeometry args={[0.66, 0.66, 0.86, 48]} />
        <meshStandardMaterial color="#8c4a1c" roughness={0.3} transparent opacity={0.35} />
      </mesh>
      {/* Etiketti */}
      <mesh position={[0, -0.28, 0]} rotation-y={Math.PI}>
        <cylinderGeometry args={[0.728, 0.728, 1.18, 96, 1, true]} />
        <meshStandardMaterial map={label} roughness={0.85} />
      </mesh>
      {/* Korkki: uurrettu kaulus */}
      <mesh position={[0, 1.22, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.32, 0.5, 48]} />
        <meshStandardMaterial color="#efe6d8" roughness={0.5} />
      </mesh>
      {Array.from({ length: lite ? 20 : 28 }, (_, i) => (
        <mesh key={i} position={[Math.sin((i / (lite ? 20 : 28)) * Math.PI * 2) * 0.322, 1.22, Math.cos((i / (lite ? 20 : 28)) * Math.PI * 2) * 0.322]} rotation-y={(i / (lite ? 20 : 28)) * Math.PI * 2}>
          <boxGeometry args={[0.018, 0.46, 0.012]} />
          <meshStandardMaterial color="#e4d9c9" roughness={0.6} />
        </mesh>
      ))}
      {/* Pipetin kumipallo */}
      <mesh geometry={bulb} castShadow>
        <meshPhysicalMaterial color="#f1e8dc" roughness={0.35} clearcoat={0.4} />
      </mesh>
    </group>
  );
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fff3e2" />
      <directionalLight position={[-4, 2, -2]} intensity={0.5} color="#ffe2c4" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[3, 2, 4]} scale={[2.5, 6, 1]} color="#fff4e6" />
        <Lightformer form="rect" intensity={1.6} position={[-4, 1, 2]} scale={[1.2, 6, 1]} />
        <Lightformer form="rect" intensity={0.5} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[8, 8, 1]} />
        <Lightformer form="rect" intensity={0.25} position={[0, 0, -6]} scale={[20, 20, 1]} color="#f0e2d0" />
      </Environment>
    </>
  );
}

export default function SerumBottle({ spin }: { spin: boolean }) {
  const { tier } = useDeviceTier();
  const lite = tier !== "high";
  return (
    <Canvas dpr={lite ? [1, 1.5] : [1, 2]} frameloop={spin ? "always" : "demand"} camera={{ position: [0, 0.55, 6.4], fov: 32 }} gl={{ antialias: true, alpha: true }}>
      <Lights />
      <Bottle spin={spin} lite={lite} />
      <ContactShadows frames={1} position={[0, -1.46, 0]} opacity={0.45} scale={5} blur={2.4} far={2} color="#5a4030" />
    </Canvas>
  );
}
