"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Project } from "@/lib/projects";
import { motion, prefersReducedMotion } from "@/lib/motion";
import SectionHeader from "@/components/ui/SectionHeader";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Props = { projects: Project[]; index?: string; /** Näitä ei näytetä tietokoneella (slugit) */ hideOnDesktop?: string[] };

/** Referenssiprojektit ruudukkona: kuva zoomaa ja kallistuu hoverissa, tiedot liukuvat esiin. */
export default function ProjectsGrid({ projects, index = "02", hideOnDesktop = [] }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-project]");
      gsap.set(cards, { y: 80, opacity: 0 });
      ScrollTrigger.batch(cards, {
        start: motion.start,
        once: true,
        onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: motion.duration.slow, ease: motion.ease.out, stagger: 0.1 }),
      });
      // Kortti kallistuu hiiren mukaan
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      cards.forEach((card) => {
        const media = card.querySelector<HTMLElement>("[data-media]");
        if (!media) return;
        const rx = gsap.quickTo(media, "rotationX", { duration: 0.7, ease: "power3.out" });
        const ry = gsap.quickTo(media, "rotationY", { duration: 0.7, ease: "power3.out" });
        card.addEventListener("pointermove", (e) => {
          const r = card.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 8);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
        });
        card.addEventListener("pointerleave", () => {
          rx(0);
          ry(0);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="referenssit-otsikko" className="section-y">
      <div className="container-x">
        <SectionHeader
          index={index}
          label="Konseptit"
          title="Sivustoja eri toimialoille."
          text="Alla olevat työt ovat konsepteja, joilla näytämme tyylimme ja osaamisemme. Jokaisella toimialalla on omat asiakkaansa ja omat tapansa valita, joten yksikään sivusto ei ala valmispohjasta."
          id="referenssit-otsikko"
        />
        <ul className="mt-16 grid gap-x-4 gap-y-14 md:grid-cols-2">
          {projects.map((p, i) => (
            <li key={p.slug} id={p.slug} data-project className={`group scroll-mt-28 ${i % 2 === 1 ? "md:mt-24" : ""} ${hideOnDesktop.includes(p.slug) ? "lg:hidden" : ""}`}>
              <div className="[perspective:1400px]">
                <div
                  data-media
                  className="relative aspect-[16/9] overflow-hidden rounded-[1.5rem] border border-line bg-ink-3 transition-[border-color] duration-500 [transform-style:preserve-3d] group-hover:border-line-strong"
                >
                  <Image
                    src={p.image}
                    alt={`${p.name} – ${p.industry.toLowerCase()}sivuston konsepti`}
                    fill
                    sizes="(min-width: 768px) 48vw, 92vw"
                    className="object-cover object-top grayscale-[35%] transition-[transform,filter] duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04] group-hover:grayscale-0"
                  />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
                  <p className="absolute bottom-5 left-5 right-5 translate-y-3 text-sm text-white/90 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
                    {p.summary}
                  </p>
                  {p.concept && (
                    <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-white backdrop-blur">
                      Konsepti
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4">
                <h3 className="display text-[clamp(2rem,3.2vw,2.9rem)]">
                  <span className="font-mono text-xs tracking-[0.16em] text-dim align-middle mr-4">{String(i + 1).padStart(2, "0")}</span>
                  {p.name}
                </h3>
                <p className="label">
                  {p.industry} · {p.year}
                </p>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tunnisteet">
                {p.tags.map((t) => (
                  <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">
                    {t}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
