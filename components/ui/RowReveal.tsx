"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Rivi kerrallaan -sisääntulo (sama kuin hintataulukossa ja UKK-osiossa):
 * lista himmenee esiin, ja suorat lapsielementit nousevat ja terävöityvät porrastetusti.
 */
export default function RowReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      const rows = Array.from(el.children) as HTMLElement[];
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top 82%", once: true } })
        .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" })
        .fromTo(
          rows,
          { opacity: 0, y: 22, filter: "blur(6px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.75, ease: "power3.out", stagger: 0.14, clearProps: "transform,filter,opacity" },
          0.1,
        );
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
