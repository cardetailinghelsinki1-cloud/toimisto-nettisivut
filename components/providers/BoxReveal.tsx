"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Kaikki laatikot ([data-box]) liukuvat sisään pehmeästi, kun ne tulevat näkyviin:
 * nousevat alhaalta, kasvavat hieman ja terävöityvät. Samassa rivissä olevat tulevat porrastetusti.
 */
export default function BoxReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    // Puhelimella syvyysanimaation saavat laatikot ([data-box-phone-off]) jätetään tälle väliin
    const phone = window.matchMedia("(max-width: 1023px)").matches;
    const boxes = gsap.utils.toArray<HTMLElement>("[data-box]").filter((b) => !(phone && (b.hasAttribute("data-box-phone-off") || b.closest("[data-depth-boxes]"))));
    if (!boxes.length) return;
    gsap.set(boxes, { opacity: 0, y: 70, scale: 0.94, filter: "blur(8px)" });
    const triggers = ScrollTrigger.batch(boxes, {
      start: "top 88%",
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.12,
          clearProps: "transform,filter,opacity",
        }),
    });
    return () => {
      triggers.forEach((t) => t.kill());
      gsap.killTweensOf(boxes);
    };
  }, [pathname]);

  return null;
}
