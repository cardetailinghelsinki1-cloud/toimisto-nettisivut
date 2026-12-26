"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import AnimatedText from "@/components/ui/AnimatedText";
import { depthCam } from "@/lib/depth";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type Stat = { value: number; prefix?: string; suffix?: string; label: string; note: string };

type Props = {
  stats: Stat[];
  label?: string;
  title?: string;
  /** Syvyyslento: luvut saapuvat syvältä avaruudesta kohti katsojaa (etusivu) */
  depth?: boolean;
};

/** Lukuja, jotka laskevat ylöspäin rullamittarin tapaan. */
export default function Stats({ stats, label = "Lupauksemme", title = "Numeroina.", depth = false }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!depth || prefersReducedMotion() || !root.current) return;
      const items = gsap.utils.toArray<HTMLElement>(".stat-item", root.current);
      const mm = gsap.matchMedia();

      // Kone: osio kiinnittyy, kamera syöksyy eteenpäin ja luvut saapuvat yksi kerrallaan syvyydestä vinosti sivulta
      mm.add("(min-width: 1024px)", () => {
        const from = [-1, -0.4, 0.4, 1];
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=140%", pin: true, scrub: 0.8, anticipatePin: 1 },
        });
        tl.to(depthCam, { boost: 1, duration: 0.6, ease: "power2.in" }, 0)
          .fromTo(
            root.current!.querySelector("h2"),
            { z: -900, opacity: 0, filter: "blur(10px)" },
            { z: 0, opacity: 1, filter: "blur(0px)", duration: 1, ease: "power3.out" },
            0,
          )
          .to(depthCam, { boost: 0, duration: 1.4, ease: "power2.out" }, 1.6);
        // Lopputilat annetaan suoraan: CSS-siirtymä voi muuten jättää luetun lähtöarvon kesken
        gsap.set(items, { transition: "none" });
        items.forEach((el, i) => {
          tl.fromTo(
            el,
            { z: -1800, x: from[i] * 420, y: (i % 2 ? -1 : 1) * 120, opacity: 0, filter: "blur(12px)" },
            { z: 0, x: 0, y: 0, opacity: 1, filter: "blur(0px)", duration: 1.2, ease: "power3.out" },
            0.3 + i * 0.35,
          );
        });
        return () => {
          depthCam.boost = 0;
        };
      });

      // Puhelin: kevyempi versio ilman kiinnitystä, luvut nousevat syvyydestä vierityksen tahdissa
      mm.add("(max-width: 1023px)", () => {
        gsap.set(items, { transition: "none" });
        items.forEach((el) => {
          gsap.fromTo(
            el,
            { z: -500, opacity: 0 },
            { z: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 60%", scrub: 0.6 } },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [depth] },
  );

  return (
    <section ref={root} aria-labelledby="luvut-otsikko" className={`section-y border-y border-line ${depth ? "lg:flex lg:min-h-svh lg:flex-col lg:justify-center" : ""}`}>
      <div className={`container-x ${depth ? "w-full [perspective:1400px]" : ""}`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <AnimatedText as="h2" variant="mask" id="luvut-otsikko" className="display text-[clamp(2.4rem,5vw,4.4rem)]">
            {title}
          </AnimatedText>
          <p className="label">{label}</p>
        </div>
        <dl className="mt-14 grid [transform-style:preserve-3d] grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.label} className="stat-item border-t border-line-strong pt-6">
              <dt className="label">{String(i + 1).padStart(2, "0")} — {s.label}</dt>
              <dd className="mt-6">
                <AnimatedText
                  as="span"
                  variant="counter"
                  value={s.value}
                  prefix={s.prefix}
                  suffix={s.suffix}
                  delay={i * 0.08}
                  className="stat-num font-serif text-[clamp(3.6rem,8vw,7.5rem)] leading-none"
                />
                <p className="stat-note mt-4 max-w-[22ch] text-sm leading-relaxed text-muted">{s.note}</p>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
