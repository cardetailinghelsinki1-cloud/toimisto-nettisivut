"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useGSAPNear } from "@/hooks/useGSAPNear";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Rivi kerrallaan -sisääntulo (sama kuin hintataulukossa ja UKK-osiossa):
 * lista himmenee esiin, ja suorat lapsielementit nousevat ja terävöityvät porrastetusti.
 */
export default function RowReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAPNear(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      const rows = Array.from(el.children) as HTMLElement[];
      // CSS:n hover-siirtymä ei saa hidastaa sisääntuloa
      gsap.set(rows, { transition: "none" });
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top 82%", once: true } })
        .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" })
        .fromTo(
          rows,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.75, ease: "power3.out", stagger: 0.14, clearProps: "transform,opacity,transition" },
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
