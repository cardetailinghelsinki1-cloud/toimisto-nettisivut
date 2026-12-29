"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useGSAPNear } from "@/hooks/useGSAPNear";
import SectionHeader from "@/components/ui/SectionHeader";
import MagneticButton from "@/components/ui/MagneticButton";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type FaqItem = { q: string; a: string };

type Props = { items: FaqItem[]; index?: string; title?: string; initial?: number };

function Item({ item, i, hidden }: { item: FaqItem; i: number; hidden?: boolean }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const id = `ukk-${i}`;

  const toggle = () => {
    const el = panel.current;
    if (!el) return;
    const next = !open;
    setOpen(next);
    const d = prefersReducedMotion() ? 0 : 0.6;
    if (next) {
      gsap.fromTo(el, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: d, ease: "expo.out" });
    } else {
      gsap.to(el, { height: 0, opacity: 0, duration: d * 0.7, ease: "power3.inOut" });
    }
  };

  return (
    <li data-faq-item={i} hidden={hidden} className="faq-item border-b border-line">
      <h3>
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={toggle}
          className="group flex w-full items-center justify-between gap-6 py-7 text-left"
        >
          <span className="flex items-baseline gap-5">
            <span className="font-mono text-[0.68rem] tracking-[0.16em] text-dim">{String(i + 1).padStart(2, "0")}</span>
            <span className="text-[clamp(1.15rem,2vw,1.5rem)] transition-colors group-hover:text-silver">{item.q}</span>
          </span>
          <span aria-hidden className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line-strong transition-colors group-hover:border-fg">
            <span className="absolute h-px w-3.5 bg-fg" />
            <span className={`absolute h-px w-3.5 bg-fg transition-transform duration-500 ${open ? "rotate-0" : "rotate-90"}`} />
          </span>
        </button>
      </h3>
      <div
        ref={panel}
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-btn`}
        inert={!open}
        className="h-0 overflow-hidden opacity-0"
      >
        <p className="max-w-3xl pb-8 pl-[2.6rem] leading-relaxed text-muted">{item.a}</p>
      </div>
    </li>
  );
}

/** UKK haitarina. Vastaukset ovat HTML:ssä (hakukoneet ja tekoälyhaut näkevät ne). */
export default function Faq({ items, index = "05", title = "Usein kysyttyä.", initial = 5 }: Props) {
  const [all, setAll] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const extra = items.length - initial;

  // Kysymykset tulevat esiin rivi kerrallaan, kuten hintavertailun taulukko
  useGSAPNear(
    () => {
      const ul = list.current;
      if (prefersReducedMotion() || !ul) return;
      const rows = [...ul.querySelectorAll<HTMLElement>("[data-faq-item]")].filter((r) => !r.hidden);
      // CSS:n hover-siirtymä ei saa hidastaa sisääntuloa
      gsap.set(rows, { transition: "none" });
      gsap
        .timeline({ scrollTrigger: { trigger: ul, start: "top 82%", once: true } })
        .fromTo(ul, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" })
        .fromTo(
          rows,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.75, ease: "power3.out", stagger: 0.14, clearProps: "transform,opacity,transition" },
          0.1,
        );
    },
    { scope: list },
  );

  // Kun lista laajenee tai supistuu, sivun korkeus muuttuu → skrolliefektit lasketaan uudelleen
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    ScrollTrigger.refresh();
    if (!all || !list.current) return;
    const added = list.current.querySelectorAll<HTMLElement>(`[data-faq-item]`);
    const fresh = [...added].slice(initial);
    fresh[0]?.querySelector("button")?.focus({ preventScroll: true });
    if (!prefersReducedMotion()) gsap.from(fresh, { opacity: 0, y: 24, stagger: 0.05, duration: 0.7, ease: "expo.out" });
  }, [all, initial]);

  return (
    <section aria-labelledby="ukk-otsikko" className="section-y border-t border-line">
      <div className="container-x grid gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeader index={index} label="UKK" title={title} id="ukk-otsikko" />
        </div>
        <ul ref={list} className="border-t border-line">
          {items.map((item, i) => (
            <Item key={item.q} item={item} i={i} hidden={!all && i >= initial} />
          ))}
        </ul>
        {extra > 0 && (
          <div className="lg:col-start-2 -mt-6">
            <MagneticButton variant="outline" ariaExpanded={all} onClick={() => setAll((v) => !v)}>
              {all ? "Näytä vähemmän" : `Näytä kaikki kysymykset (${items.length})`}
              <span aria-hidden className={`transition-transform duration-500 ${all ? "rotate-180" : ""}`}>↓</span>
            </MagneticButton>
          </div>
        )}
      </div>
    </section>
  );
}
