"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Testimonial } from "@/lib/testimonials";
import { motion, prefersReducedMotion } from "@/lib/motion";
import SectionHeader from "@/components/ui/SectionHeader";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Stars({ rating }: { rating: number }) {
  return (
    <p role="img" className="flex gap-1 text-fg" aria-label={`${rating} / 5 tähteä`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={`h-3.5 w-3.5 ${i < rating ? "fill-current" : "fill-white/15"}`} aria-hidden>
          <path d="m10 1.5 2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 15l-5.4 3 1.2-6L1.3 7.8l6.1-.7L10 1.5Z" />
        </svg>
      ))}
    </p>
  );
}

type Props = {
  testimonials: Testimonial[];
  index?: string;
  title?: string;
  link?: { href: string; label: string };
};

/** Nostoja asiakaskertomuksista: iso lainaus + kaksi pienempää korttia. */
export default function TestimonialsPreview({
  testimonials,
  index = "05",
  title = "Asiakkaat omin sanoin.",
  link = { href: "/asiakaskertomukset", label: "Lue kaikki kertomukset" },
}: Props) {
  const root = useRef<HTMLElement>(null);
  const [first, ...rest] = testimonials;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-quote]");
      gsap.set(items, { y: 60, opacity: 0 });
      ScrollTrigger.batch(items, {
        start: motion.start,
        once: true,
        onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: motion.duration.slow, ease: motion.ease.out, stagger: 0.12 }),
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="kertomukset-otsikko" className="section-y">
      <div className="container-x">
        <SectionHeader index={index} label="Asiakaskertomukset" title={title} link={link} id="kertomukset-otsikko" />

        <div className="mt-16 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <figure data-quote className="card-lift flex flex-col justify-between rounded-[1.75rem] border border-line bg-ink-2 p-8 md:p-12">
            <span aria-hidden className="font-serif text-[6rem] leading-[0.6] text-white/20">“</span>
            <blockquote className="display mt-6 text-[clamp(1.9rem,3.4vw,3.2rem)] leading-[1.08]">{first.quote}</blockquote>
            <figcaption className="mt-10 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-6">
              <div>
                <p className="font-medium">{first.name}</p>
                <p className="text-sm text-muted">{first.role}, {first.company}</p>
              </div>
              <Stars rating={first.rating} />
            </figcaption>
          </figure>
          <div className="grid gap-4">
            {rest.map((t) => (
              <figure key={t.quote} data-quote className="card-lift flex flex-col justify-between rounded-[1.75rem] border border-line bg-ink-2 p-8">
                <blockquote className="text-[1.08rem] leading-relaxed">“{t.quote}”</blockquote>
                <figcaption className="mt-8 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-medium">{t.name}</p>
                    <p className="text-sm text-muted">{t.role}, {t.company}</p>
                  </div>
                  <Stars rating={t.rating} />
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
