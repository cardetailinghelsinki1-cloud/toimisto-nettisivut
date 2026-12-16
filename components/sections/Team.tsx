"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Member } from "@/lib/team";
import { motion, prefersReducedMotion } from "@/lib/motion";
import SectionHeader from "@/components/ui/SectionHeader";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Props = { team: Member[]; index?: string };

/** Tiimi: kuva (tai nimikirjaimet), nimi ja rooli. Hoverissa kuva terävöityy ja esittely nousee. */
export default function Team({ team, index = "03" }: Props) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-member]");
      gsap.set(items, { y: 70, opacity: 0 });
      ScrollTrigger.batch(items, {
        start: motion.start,
        once: true,
        onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: motion.duration.slow, ease: motion.ease.out, stagger: 0.12 }),
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="tiimi-otsikko" className="section-y border-t border-line">
      <div className="container-x">
        <SectionHeader index={index} label="Tiimi" title="Ihmiset taustalla." text="Pieni tiimi, suora yhteys. Projektisi tekijät ovat samat ihmiset, joiden kanssa puhut." id="tiimi-otsikko" />
        <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((m) => (
            <li key={m.role} data-member className="group">
              <div className="card-lift aspect-[4/5] overflow-hidden rounded-[1.5rem] border border-line bg-ink-2">
                {m.image ? (
                  <Image
                    src={m.image}
                    alt={`${m.name}, ${m.role}`}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                    className="object-cover grayscale transition-all duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-105 group-hover:grayscale-0"
                  />
                ) : (
                  <div aria-hidden className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.08),transparent_60%)]">
                    <span className="font-serif text-[7rem] text-white/15 transition-all duration-700 group-hover:scale-110 group-hover:text-white/35">
                      {m.initials}
                    </span>
                    <span className="absolute bottom-5 left-5 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-dim">[TÄYDENNÄ: kuva]</span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/90 to-transparent p-6 pt-16 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-y-0 group-focus-within:translate-y-0">
                  <p className="text-sm leading-relaxed text-white/85">{m.bio}</p>
                </div>
              </div>
              <h3 className="mt-5 text-xl font-medium">{m.name}</h3>
              <p className="label mt-2">{m.role}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
