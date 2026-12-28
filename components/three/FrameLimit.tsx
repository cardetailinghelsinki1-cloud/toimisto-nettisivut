"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

/**
 * Piirtää 3D-näkymän enintään `fps` kertaa sekunnissa (Canvas frameloop="demand").
 * Animaatiot laskevat liikkeen kuluneesta ajasta, joten nopeus pysyy samana – näytönohjaimen työ puolittuu.
 */
export default function FrameLimit({ fps = 30, active = true }: { fps?: number; active?: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!active) return;
    const step = 1000 / fps - 2;
    let last = 0;
    let raf = 0;
    const tick = (now: number) => {
      if (now - last >= step) {
        last = now;
        invalidate();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, fps, invalidate]);
  return null;
}
