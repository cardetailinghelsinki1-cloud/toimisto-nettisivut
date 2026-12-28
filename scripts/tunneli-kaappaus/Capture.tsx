"use client";

import { useEffect, useRef, useState } from "react";
import { advance } from "@react-three/fiber";
import TunnelScene, { type TunnelState, type Tier } from "@/components/three/TunnelScene";
import { projects } from "@/lib/projects";

declare global {
  interface Window {
    __ready?: boolean;
    __frame?: (p: number, t: number) => Promise<string>;
  }
}

export default function Capture() {
  const state = useRef<TunnelState>({ progress: 0, px: 0, py: 0 });
  const [tier, setTier] = useState<Tier | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTier(new URLSearchParams(location.search).get("tier") === "low" ? "low" : "high");
  }, []);
  useEffect(() => {
    if (!tier) return;
    let stop = false;
    const warm = async () => {
      // Tekstuurit ja varjostimet valmiiksi
      for (let i = 0; i < 400 && !stop && !window.__ready; i++) {
        advance(0);
        await new Promise((r) => setTimeout(r, 50));
      }
    };
    void warm();
    window.__frame = async (p, t) => {
      state.current.progress = p;
      advance(t);
      const c = document.querySelector("canvas")!;
      return c.toDataURL("image/png");
    };
    return () => {
      stop = true;
    };
  }, [tier]);
  if (!tier) return null;
  const images = projects.map((p) => (tier === "high" ? p.texture : p.imageSm));
  return (
    <div style={{ position: "fixed", inset: 0, background: "#050506", zIndex: 9999 }}>
      <TunnelScene state={state} tier={tier} images={images} layer="walls" snap capture onReady={() => (window.__ready = true)} />
    </div>
  );
}
