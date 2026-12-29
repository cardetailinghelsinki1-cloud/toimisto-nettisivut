"use client";

import { useEffect, useRef } from "react";

const BAT =
  "M32 24L30 22Q27 17 24 20Q21 15 18 18Q14 13 10 16Q8 10 2 6Q14 6 24 10Q27 11 29 10L29 5L31 8L33 8L35 5L35 10Q37 11 40 10Q50 6 62 6Q56 10 54 16Q50 13 46 18Q43 15 40 20Q37 17 34 22Z";

/** Halloween: lepakko lentää silloin tällöin taivaan yläosan poikki. */
export default function Bats() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    let timer = 0;
    const fly = () => {
      if (!document.hidden) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const ltr = Math.random() < 0.5;
        const size = 34 + Math.random() * 20;
        const y0 = h * (0.08 + Math.random() * 0.3);
        const el = document.createElement("div");
        el.className = "absolute left-0 top-0";
        el.innerHTML = `<svg viewBox="0 0 64 30" width="${size}" height="${size * 0.47}" class="bat-flap"><path d="${BAT}" fill="rgba(255,138,51,0.7)"/></svg>`;
        box.appendChild(el);
        const sx = ltr ? -60 : w + 60;
        const ex = ltr ? w + 60 : -60;
        const dur = 5500 + Math.random() * 3500;
        const frames = Array.from({ length: 9 }, (_, i) => {
          const k = i / 8;
          return { transform: `translate(${sx + (ex - sx) * k}px, ${y0 + Math.sin(k * Math.PI * 3) * h * 0.04 - k * h * 0.05}px)` };
        });
        const a = el.animate(frames, { duration: dur, easing: "linear" });
        a.onfinish = () => el.remove();
      }
      timer = window.setTimeout(fly, 6000 + Math.random() * 7000);
    };
    timer = window.setTimeout(fly, 2500);
    return () => clearTimeout(timer);
  }, []);
  return <div ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden" />;
}
