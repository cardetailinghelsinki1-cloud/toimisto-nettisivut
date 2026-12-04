"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/** Mukautettu kursori, joka laajenee linkkien päällä. Vain hiirellä käytettävillä laitteilla. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced || !dot.current || !ring.current) return;
    document.documentElement.classList.add("has-cursor");

    const dx = gsap.quickTo(dot.current, "x", { duration: 0.12, ease: "power3.out" });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.12, ease: "power3.out" });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.5, ease: "power3.out" });
    const ry = gsap.quickTo(ring.current, "y", { duration: 0.5, ease: "power3.out" });
    gsap.set([dot.current, ring.current], { xPercent: -50, yPercent: -50, opacity: 0 });

    let visible = false;
    const move = (e: PointerEvent) => {
      if (!visible) {
        gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3 });
        visible = true;
      }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      const target = (e.target as Element)?.closest?.("a, button, [data-cursor], label, summary, select");
      const text = (e.target as Element)?.closest?.("input, textarea");
      ring.current!.dataset.state = text ? "text" : target ? "hover" : "";
    };
    const leave = () => {
      gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.3 });
      visible = false;
    };
    const down = () => gsap.to(ring.current, { scale: 0.8, duration: 0.2 });
    const up = () => gsap.to(ring.current, { scale: 1, duration: 0.3 });
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[70] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div ref={ring} className="cursor-ring fixed left-0 top-0" />
      <div ref={dot} className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-white mix-blend-difference" />
    </div>
  );
}
