"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Testimonial } from "@/lib/testimonials";
import { prefersReducedMotion } from "@/lib/motion";
import SectionHeader from "@/components/ui/SectionHeader";
import { Stars } from "./TestimonialsPreview";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Props = { testimonials: Testimonial[]; index?: string };

/** Asiakaslainaukset isoina: lainaus, nimi, rooli, yritys ja tähdet. */
export default function TestimonialsList({ testimonials, index = "03" }: Props) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>("[data-quote]").forEach((el) => {
        gsap.from(el, { opacity: 0, y: 60, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 80%", once: true } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="lainaukset-otsikko" className="section-y border-t border-line">
      <div className="container-x">
        <SectionHeader index={index} label="Asiakaskertomukset" title="Asiakkaat omin sanoin." id="lainaukset-otsikko" />
        <div className="mt-16">
          {testimonials.map((t, i) => (
            <figure
              key={t.quote}
              data-quote
              className="grid gap-8 border-t border-line py-14 md:grid-cols-[8rem_minmax(0,1fr)] md:py-20"
            >
              <span aria-hidden className="font-mono text-xs tracking-[0.16em] text-dim">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <blockquote className="display max-w-[24ch] text-[clamp(2rem,4.6vw,4.2rem)] leading-[1.05]">“{t.quote}”</blockquote>
                <figcaption className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <span aria-hidden className="grid h-12 w-12 place-items-center rounded-full border border-line-strong font-serif text-lg text-muted">
                    ?
                  </span>
                  <span>
                    <span className="block font-medium">{t.name}</span>
                    <span className="block text-sm text-muted">{t.role}, {t.company}</span>
                  </span>
                  <Stars rating={t.rating} />
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
