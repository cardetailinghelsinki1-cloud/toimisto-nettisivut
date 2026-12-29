"use client";

import { useEffect, useRef } from "react";
import { preloaderBusy } from "@/lib/preloaderState";

const COLORS = ["255,214,140", "255,255,255", "255,150,170", "150,220,255", "200,170,255", "255,190,110"];

/**
 * Ilotulitus (uusivuosi): raketteja nousee taivaan yläosaan muutaman sekunnin välein ja ne räjähtävät
 * kipinöiksi. Piirto käy vain, kun kipinöitä on ilmassa; välillä kangas lepää.
 */
export default function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    let w = 0;
    let h = 0;
    const size = () => {
      w = cv.width = window.innerWidth;
      h = cv.height = window.innerHeight;
    };
    size();
    window.addEventListener("resize", size);
    const small = w < 768;

    type Rocket = { x: number; y: number; ty: number; vy: number; c: string };
    type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string; s: number };
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    let raf = 0;
    let timer = 0;
    let prev = 0;

    const launch = () => {
      if (!document.hidden && !preloaderBusy()) {
        rockets.push({ x: w * (0.15 + Math.random() * 0.7), y: h * 0.62, ty: h * (0.12 + Math.random() * 0.26), vy: -(h * 0.55), c: COLORS[(Math.random() * COLORS.length) | 0] });
        wake();
      }
      timer = window.setTimeout(launch, 1300 + Math.random() * 2600);
    };
    const explode = (r: Rocket) => {
      const n = small ? 38 : 64;
      const c2 = Math.random() < 0.35 ? COLORS[(Math.random() * COLORS.length) | 0] : r.c;
      const sp = Math.min(w, h) * (small ? 0.42 : 0.3);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.2;
        const v = sp * (0.55 + Math.random() * 0.45);
        const max = 1.1 + Math.random() * 0.7;
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: max, max, c: i % 3 ? r.c : c2, s: 1 + Math.random() * 1.2 });
      }
    };
    const frame = (now: number) => {
      const dt = prev ? Math.min(0.05, (now - prev) / 1000) : 0.016;
      prev = now;
      // Häivytetään edellistä kuvaa: kipinöihin jää lyhyt vana
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy * dt;
        ctx.fillStyle = `rgba(${r.c},0.9)`;
        ctx.fillRect(r.x - 1, r.y, 2, 6);
        if (r.y <= r.ty) {
          rockets.splice(i, 1);
          explode(r);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const drag = Math.pow(0.18, dt);
        s.vx *= drag;
        s.vy = s.vy * drag + h * 0.12 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const k = s.life / s.max;
        ctx.fillStyle = `rgba(${s.c},${(k * k * 0.95).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.s, 0, 6.283);
        ctx.fill();
      }
      if (rockets.length || sparks.length) raf = requestAnimationFrame(frame);
      else {
        ctx.clearRect(0, 0, w, h);
        raf = 0;
        prev = 0;
      }
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    timer = window.setTimeout(launch, 1500);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full opacity-90" />;
}
