"use client";

import { useEffect, useRef } from "react";

/**
 * Tähdenlento taivaan halki. Sen voi napauttaa lennon aikana: tähti hajoaa pieniksi kipinöiksi.
 * Kaikki liike on transform-/opacity-animaatiota, joten se ei kuormita sivua.
 */
export default function ShootingStar({ onDone }: { onDone: () => void }) {
  const fly = useRef<HTMLDivElement>(null);
  const star = useRef<HTMLButtonElement>(null);
  const burst = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  const hit = useRef(false);

  useEffect(() => {
    const el = fly.current;
    if (!el) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Lähtö oikealta ylhäältä, lento vinosti alas vasemmalle (kulma 20–32°)
    const sx = w * (0.55 + Math.random() * 0.4);
    const sy = h * (0.06 + Math.random() * 0.2);
    const ang = ((20 + Math.random() * 12) * Math.PI) / 180;
    const len = Math.min(w * 0.75, 900);
    const ex = sx - Math.cos(ang) * len;
    const ey = sy + Math.sin(ang) * len;
    el.style.setProperty("--a", `${180 - (ang * 180) / Math.PI}deg`);
    const anim = el.animate(
      [
        { transform: `translate(${sx}px, ${sy}px)`, opacity: 0 },
        { opacity: 1, offset: 0.12 },
        { opacity: 1, offset: 0.75 },
        { transform: `translate(${ex}px, ${ey}px)`, opacity: 0 },
      ],
      { duration: 1900, easing: "cubic-bezier(.3,.1,.6,1)", fill: "forwards" },
    );
    anim.onfinish = () => {
      if (!hit.current) done.current();
    };
    return () => anim.cancel();
  }, []);

  const pop = () => {
    const el = fly.current;
    const b = burst.current;
    if (!el || !b || hit.current) return;
    hit.current = true;
    // Pysäytetään tähti paikalleen ja räjäytetään se kipinöiksi
    el.getAnimations().forEach((a) => a.pause());
    star.current?.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(2.4)" }], { duration: 260, fill: "forwards" });
    const n = 14;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "absolute left-0 top-0 h-[3px] w-[3px] rounded-full bg-white shadow-[0_0_6px_1px_rgba(255,255,255,0.8)]";
      b.appendChild(s);
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const r = 26 + Math.random() * 34;
      s.animate(
        [
          { transform: "translate(-1.5px,-1.5px) scale(1)", opacity: 1 },
          { transform: `translate(${Math.cos(a) * r - 1.5}px, ${Math.sin(a) * r - 1.5}px) scale(.3)`, opacity: 0 },
        ],
        { duration: 700 + Math.random() * 300, easing: "cubic-bezier(.15,.7,.3,1)", fill: "forwards" },
      );
    }
    const ring = document.createElement("span");
    ring.className = "absolute -left-6 -top-6 h-12 w-12 rounded-full border border-white/70";
    b.appendChild(ring);
    ring.animate([{ transform: "scale(.2)", opacity: 1 }, { transform: "scale(1.6)", opacity: 0 }], { duration: 650, easing: "ease-out", fill: "forwards" });
    window.setTimeout(() => done.current(), 1100);
  };

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      <div ref={fly} className="absolute left-0 top-0 opacity-0" style={{ willChange: "transform, opacity" }}>
        {/* Pyrstö */}
        <span
          className="pointer-events-none absolute left-0 top-[-1px] h-[2px] w-[190px] origin-left rounded-full bg-[linear-gradient(90deg,rgba(255,255,255,0.95),rgba(255,255,255,0))]"
          style={{ transform: "rotate(calc(var(--a) - 180deg))" }}
        />
        {/* Tähti ja reilu napautusalue */}
        <button
          ref={star}
          type="button"
          tabIndex={-1}
          onPointerDown={pop}
          className="pointer-events-auto absolute -left-7 -top-7 flex h-14 w-14 cursor-pointer items-center justify-center"
        >
          <span className="h-[5px] w-[5px] rounded-full bg-white shadow-[0_0_10px_3px_rgba(255,255,255,0.85)]" />
        </button>
        <div ref={burst} className="pointer-events-none absolute left-0 top-0" />
      </div>
    </div>
  );
}
