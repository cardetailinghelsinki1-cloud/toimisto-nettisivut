"use client";

import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";

/** Yksi yhteinen WebGL-canvas, johon kaikki palvelukorttien ikonit piirretään (drei View). */
export default function IconCanvas({ dpr }: { dpr: [number, number] }) {
  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 }}
      aria-hidden
    >
      <View.Port />
    </Canvas>
  );
}
