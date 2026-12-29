"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useGSAPNear } from "@/hooks/useGSAPNear";
import { prefersReducedMotion } from "@/lib/motion";
import SectionHeader from "@/components/ui/SectionHeader";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type Step = { title: string; text: string; duration: string; points: string[] };

type Props = {
  steps: Step[];
  index?: string;
  /** Syvyys: vaiheet saapuvat syvältä vuorotellen vasemmalta ja oikealta kuin porteista (etusivu) */
  depth?: boolean;
};

/** Vaiheen laatikko. Puhelimella aluksi vain muutama rivi; "Lue lisää" avaa koko sisällön. */
function StepBox({ step, i }: { step: Step; i: number }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const id = `vaihe-${i + 1}-sisalto`;

  const toggle = () => {
    const el = wrap.current;
    const reduced = prefersReducedMotion();
    if (!el || reduced) {
      setOpen((v) => !v);
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return;
    }
    if (!open) {
      const from = el.offsetHeight;
      setOpen(true);
      requestAnimationFrame(() => {
        gsap.fromTo(el, { height: from }, { height: "auto", duration: 0.7, ease: "expo.out", clearProps: "height", onComplete: () => ScrollTrigger.refresh() });
      });
    } else {
      const from = el.offsetHeight;
      setOpen(false);
      requestAnimationFrame(() => {
        const to = el.offsetHeight;
        gsap.fromTo(el, { height: from }, { height: to, duration: 0.5, ease: "power3.inOut", clearProps: "height", onComplete: () => ScrollTrigger.refresh() });
      });
    }
  };

  return (
    <div data-box className="process-box rounded-[1.5rem] border border-line bg-ink-2 p-6 md:mt-9 md:p-8">
      <div
        ref={wrap}
        id={id}
        className={`overflow-hidden md:max-h-none md:overflow-visible md:[mask-image:none] ${
          open ? "" : "max-h-[5.25rem] [mask-image:linear-gradient(to_bottom,black_40%,transparent)]"
        }`}
      >
        <p className="text-[1.05rem] leading-relaxed text-muted">{step.text}</p>
        <ul className="mt-6 grid gap-2.5">
          {step.points.map((p) => (
            <li key={p} className="flex gap-3 text-[0.97rem]">
              <span aria-hidden className="mt-[0.6em] h-px w-3 shrink-0 bg-fg/60" />
              {p}
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        className="mt-4 flex w-full items-center justify-between gap-4 border-t border-line pt-4 text-left text-[0.95rem] text-muted transition-colors hover:text-fg md:hidden"
      >
        {open ? "Näytä vähemmän" : "Lue lisää"}
        <span aria-hidden className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-strong">
          <span className="absolute h-px w-3 bg-fg" />
          <span className={`absolute h-px w-3 bg-fg transition-transform duration-500 ${open ? "rotate-0" : "rotate-90"}`} />
        </span>
      </button>
    </div>
  );
}

/** Työprosessi skrollin mukaan etenevänä aikajanana: viiva täyttyy ja vaiheet syttyvät. */
export default function ProcessTimeline({ steps, index = "04", depth = false }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAPNear(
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

      if (!depth) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        gsap.utils.toArray<HTMLElement>("[data-step]").forEach((el, i) => {
          const side = i % 2 ? 1 : -1;
          gsap.fromTo(
            el,
            { z: -900, x: side * 260, rotateY: side * -12, transformPerspective: 1400, opacity: 0 },
            { z: 0, x: 0, rotateY: 0, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 105%", end: "top 55%", scrub: 0.8 } },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [depth] },
  );

  return (
    <section ref={root} data-quiet-bg aria-labelledby="prosessi-otsikko" className="section-y border-t border-line">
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
              <StepBox step={s} i={i} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
