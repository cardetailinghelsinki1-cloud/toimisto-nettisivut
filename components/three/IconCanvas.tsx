"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type { ServiceIcon } from "@/lib/site";
import ParticleIcon from "./ParticleIcon";

type Props = {
  icon: ServiceIcon;
  count: number;
  hovered: React.RefObject<boolean>;
  still?: boolean;
  dpr: [number, number];
};

/**
 * Palvelukortin oma pieni WebGL-canvas. Ikoni on kortin sisällä, joten se liikkuu
 * kortin mukana skrollatessa ja hoverissa. Piirretään vain, kun kortti on näkyvissä.
 */
export default function IconCanvas({ icon, count, hovered, still, dpr }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} className="absolute inset-0">
      <Canvas
        dpr={dpr}
        // Mittaa asettelukoon (ei transformia): tiivis kortti pienentää symbolia scale-arvolla
        resize={{ offsetSize: true }}
        frameloop={still ? "demand" : visible ? "always" : "never"}
        camera={{ position: [0, 0, 3.7], fov: 35 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
        aria-hidden
      >
        <ParticleIcon icon={icon} count={count} hovered={hovered} still={still} />
      </Canvas>
    </div>
  );
}
