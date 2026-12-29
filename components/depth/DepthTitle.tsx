"use client";

import { createContext, useContext, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useGSAPNear } from "@/hooks/useGSAPNear";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** DepthFieldin tila: "all" = kone ja puhelin, "mobile" = vain puhelin ja tabletti, null = ei syvyyttä. */
export const DepthMode = createContext<"all" | "mobile" | null>(null);

/**
 * Osion otsikko, joka DepthFieldin sisällä nousee syvyydestä. Koneella (vain tilassa "all")
 * se myös lentää kameran ohi, kun sen ohi vieritetään. Muualla tavallinen div.
 */
export default function DepthTitle({ className, children }: { className?: string; children: ReactNode }) {
  const mode = useContext(DepthMode);
  const el = useRef<HTMLDivElement>(null);

  useGSAPNear(
    () => {
      const t = el.current;
      if (!mode || !t || prefersReducedMotion()) return;
      const mm = gsap.matchMedia();
      if (mode === "all") {
        mm.add("(min-width: 1024px)", () => {
          gsap.fromTo(
            t,
            { z: -700, transformPerspective: 1200, opacity: 0.15, transformOrigin: "30% 50%" },
            { z: 0, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: t, start: "top 100%", end: "top 55%", scrub: 0.8 } },
          );
          gsap.to(t, {
            z: 380,
            opacity: 0,
            ease: "power1.in",
            immediateRender: false,
            scrollTrigger: { trigger: t, start: "bottom 30%", end: "bottom -15%", scrub: 0.8 },
          });
        });
      }
      mm.add("(max-width: 1023px)", () => {
        gsap.fromTo(
          t,
          { z: -260, transformPerspective: 900, opacity: 0.3 },
          { z: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: t, start: "top 100%", end: "top 65%", scrub: 0.6 } },
        );
      });
      return () => mm.revert();
    },
    { target: el, dependencies: [mode] },
  );

  return (
    <div ref={el} data-depth-title className={className}>
      {children}
    </div>
  );
}
