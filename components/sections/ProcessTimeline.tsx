"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "@/lib/motion";
import SectionHeader from "@/components/ui/SectionHeader";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type Step = { title: string; text: string; duration: string; points: string[] };

type Props = { steps: Step[]; index?: string };

/** Työprosessi skrollin mukaan etenevänä aikajanana: viiva täyttyy ja vaiheet syttyvät. */
export default function ProcessTimeline({ steps, index = "04" }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        "[data-progress]",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: "[data-steps]", start: "top 60%", end: "bottom 60%", scrub: 0.6 },
        },
      );
      gsap.utils.toArray<HTMLElement>("[data-step]").forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 60%",
          end: "bottom 60%",
          onToggle: (self) => {
            el.classList.toggle("is-active", self.isActive || self.progress === 1);
            // Vain parhaillaan käsiteltävän vaiheen laatikko suurenee
            el.classList.toggle("is-current", self.isActive);
          },
          onLeave: () => el.classList.add("is-done"),
          onEnterBack: () => el.classList.remove("is-done"),
        });
        gsap.from(el.querySelectorAll("[data-fade]"), {
          opacity: 0,
          y: 30,
          duration: 0.9,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 75%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="prosessi-otsikko" className="section-y border-t border-line">
      <div className="container-x">
        <SectionHeader
          index={index}
          label="Työprosessi"
          title="Näin projekti etenee."
          text="Sinä kerrot, mitä tarvitset – me hoidamme loput. Yksi yhteyshenkilö koko matkan ajan, eikä laskutus ala ennen kuin sivusi on julkaistu."
          id="prosessi-otsikko"
        />
        <ol data-steps className="relative mt-20 md:ml-[8%]">
          {/* Aikajanan viiva */}
          <span aria-hidden className="absolute bottom-0 left-[1.1rem] top-0 w-px bg-line md:left-[1.35rem]" />
          <span aria-hidden data-progress className="absolute bottom-0 left-[1.1rem] top-0 w-px origin-top bg-fg md:left-[1.35rem]" />
          {steps.map((s, i) => (
            <li key={s.title} data-step className="process-step relative grid gap-6 pb-20 pl-14 last:pb-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-16 md:pl-24">
              <span
                aria-hidden
                className="process-dot absolute left-0 top-1 grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-ink font-mono text-[0.65rem] text-muted transition-all duration-500 md:h-11 md:w-11"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div data-fade>
                <p className="label">Vaihe {String(i + 1).padStart(2, "0")} · {s.duration}</p>
                <h3 className="display mt-4 text-[clamp(2.4rem,5vw,4.4rem)]">{s.title}</h3>
              </div>
              <div data-box className="process-box rounded-[1.5rem] border border-line bg-ink-2 p-6 md:mt-9 md:p-8">
                <p className="text-[1.05rem] leading-relaxed text-muted">{s.text}</p>
                <ul className="mt-6 grid gap-2.5">
                  {s.points.map((p) => (
                    <li key={p} className="flex gap-3 text-[0.97rem]">
                      <span aria-hidden className="mt-[0.6em] h-px w-3 shrink-0 bg-fg/60" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
