"use client";

import { useEffect, useRef } from "react";

/** Hiljainen lumisade (joulu). Kevyt 2D-piirto; pysähtyy, kun välilehti ei ole näkyvissä. */
export default function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    let w = 0;
    let h = 0;
    type F = { x: number; y: number; r: number; vy: number; sw: number; ph: number; a: number };
    let flakes: F[] = [];
    const make = (top: boolean): F => ({
      x: Math.random() * w,
      y: top ? -5 : Math.random() * h,
      r: 1 + Math.random() ** 2 * 2.4,
      vy: 14 + Math.random() * 26,
      sw: 6 + Math.random() * 14,
      ph: Math.random() * 6.3,
      a: 0.4 + Math.random() * 0.45,
    });
    const size = () => {
      w = cv.width = window.innerWidth;
      h = cv.height = window.innerHeight;
      const n = Math.min(220, Math.round((w * h) / 4500));
      flakes = Array.from({ length: n }, () => make(false));
    };
    size();
    window.addEventListener("resize", size);
    let prev = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fff";
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt * (0.6 + f.r * 0.25);
        if (f.y > h + 5) flakes[i] = make(true);
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(t * 0.6 + f.ph) * f.sw, f.y, f.r, 0, 6.283);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}
