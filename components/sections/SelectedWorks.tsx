"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Project } from "@/lib/projects";
import { motion, prefersReducedMotion } from "@/lib/motion";
import { useLenis } from "@/components/providers/SmoothScroll";
import MagneticButton from "@/components/ui/MagneticButton";
import SectionHeader from "@/components/ui/SectionHeader";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Props = {
  projects: Project[];
  index?: string;
  title?: string;
  text?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Valitut työt: vasemmalla pystysuora viivainnavigaatio, keskellä 3D-perspektiivissä
 * kallistuva projektikortti ja oikealla laskuri, projektin nimi kiiltopyyhkäisyllä ja tagit.
 * Desktopilla osio lukittuu ja skrollaus vaihtaa projektia.
 */
export default function SelectedWorks({ projects, index = "03", title = "Valitut työt.", text }: Props) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const lenis = useLenis();
  const total = projects.length;
  const p = projects[active];

  // Lukitus ja skrollin ohjaama vaihto (vain leveällä näytöllä ja kun liike sallittu)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        setPinned(true);
        st.current = ScrollTrigger.create({
          trigger: stage.current,
          start: "top top",
          end: () => `+=${window.innerHeight * 0.75 * (total - 1)}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          snap: { snapTo: 1 / (total - 1), duration: { min: 0.2, max: 0.6 }, ease: "power2.inOut", delay: 0.05 },
          onUpdate: (self) => setActive(Math.round(self.progress * (total - 1))),
        });
        return () => {
          setPinned(false);
          st.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [total] },
  );

  // Projektin vaihtuessa: kortti kääntyy ja nimi ilmestyy kiiltopyyhkäisyllä
  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.fromTo([card.current, nameRef.current], { opacity: 0 }, { opacity: 1, duration: 0.4 });
        return;
      }
      gsap.fromTo(
        card.current,
        { rotateY: -18, rotateX: 6, z: -120, opacity: 0.4 },
        { rotateY: 0, rotateX: 0, z: 0, opacity: 1, duration: motion.duration.slow, ease: motion.ease.out },
      );
      gsap.fromTo(
        nameRef.current,
        { clipPath: "inset(0 100% 0 0)", backgroundPosition: "100% 50%" },
        { clipPath: "inset(0 0% 0 0)", backgroundPosition: "0% 50%", duration: motion.duration.shine, ease: motion.ease.inOut },
      );
      gsap.fromTo("[data-meta]", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: motion.ease.out, delay: 0.2 });
    },
    { scope: root, dependencies: [active] },
  );

  // Mobiilissa aktiivinen projekti vieritetään näkyviin vaakalistassa (ei sivun skrollia)
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const ol = list.current;
    const li = ol?.children[active] as HTMLElement | undefined;
    if (!ol || !li || pinned) return;
    ol.scrollTo({ left: li.offsetLeft - ol.clientWidth / 2 + li.clientWidth / 2, behavior: "smooth" });
  }, [active, pinned]);

  // Kortti kallistuu hiiren mukaan
  useEffect(() => {
    const el = stage.current;
    const c = card.current;
    if (!el || !c || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || prefersReducedMotion()) return;
    const rx = gsap.quickTo(c, "rotationX", { duration: 0.8, ease: "power3.out" });
    const ry = gsap.quickTo(c, "rotationY", { duration: 0.8, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / r.width;
      const y = (e.clientY - (r.top + r.height / 2)) / r.height;
      ry(gsap.utils.clamp(-14, 14, x * 16));
      rx(gsap.utils.clamp(-10, 10, -y * 12));
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const go = (i: number) => {
    const next = (i + total) % total;
    if (pinned && st.current) {
      const s = st.current;
      const y = s.start + (s.end - s.start) * (next / (total - 1));
      if (lenis) lenis.scrollTo(y, { duration: 1.1 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    } else {
      setActive(next);
    }
  };

  return (
    <section ref={root} aria-labelledby="tyot-otsikko" className="relative">
      <div className="container-x pt-[var(--section-y)]">
        <SectionHeader
          index={index}
          label="Valitut työt"
          title={title}
          text={text}
          id="tyot-otsikko"
          link={{ href: "/asiakaskertomukset", label: "Kaikki referenssit" }}
        />
      </div>

      <div ref={stage} className="relative flex min-h-dvh items-center py-16 lg:py-0">
        <div className="container-x grid w-full grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[13rem_minmax(0,1fr)_minmax(0,24rem)] lg:gap-12">
          {/* Viivainnavigaatio */}
          <nav aria-label="Projektit" className="order-3 lg:order-1">
            <ol ref={list} className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0" data-lenis-prevent-touch>
              {projects.map((proj, i) => {
                const on = i === active;
                return (
                  <li key={proj.slug} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={on ? "true" : undefined}
                      className={`group flex w-full items-center gap-3 rounded-full border px-4 py-2 text-left transition-colors lg:rounded-none lg:border-0 lg:px-0 lg:py-2.5 ${
                        on ? "border-line-strong text-fg" : "border-line text-dim hover:text-fg"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`hidden h-px bg-current transition-all duration-500 ease-[var(--ease-out-expo)] lg:block ${on ? "w-10" : "w-4 group-hover:w-7"}`}
                      />
                      <span className="font-mono text-[0.68rem] tracking-[0.16em]">{pad(i + 1)}</span>
                      <span className="whitespace-nowrap text-sm">{proj.name}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            {/* Viivaimen asteikko */}
            <div aria-hidden className="mt-6 hidden gap-[5px] lg:flex">
              {Array.from({ length: 28 }, (_, i) => (
                <span key={i} className={`w-px bg-line-strong ${i % 4 === 0 ? "h-4" : "h-2"}`} />
              ))}
            </div>
          </nav>

          {/* Kallistuva projektikortti */}
          <div className="order-1 [perspective:1600px] lg:order-2">
            <div
              ref={card}
              className="relative aspect-[16/9] w-full overflow-hidden rounded-[1.5rem] border border-line-strong bg-ink-3 shadow-[0_60px_120px_-40px_rgba(0,0,0,0.9)] [transform-style:preserve-3d] will-change-transform"
            >
              {projects.map((proj, i) => (
                <Image
                  key={proj.slug}
                  src={proj.image}
                  alt={`${proj.name} – ${proj.industry.toLowerCase()}sivuston konsepti`}
                  fill
                  sizes="(min-width: 1024px) 55vw, 92vw"
                  className={`object-cover object-top transition-opacity duration-700 ${i === active ? "opacity-100" : "opacity-0"}`}
                  loading="lazy"
                />
              ))}
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-white/10" />
              {p.concept && (
                <span className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-white backdrop-blur">
                  Konsepti
                </span>
              )}
            </div>
          </div>

          {/* Projektin tiedot */}
          <div className="order-2 lg:order-3">
            <p className="label" aria-live="polite">
              <span className="text-fg">{pad(active + 1)}</span> / {pad(total)}
            </p>
            <h3 ref={nameRef} className="display text-shine mt-5 text-[clamp(2.6rem,5vw,4.6rem)]">
              {p.name}
            </h3>
            <p data-meta className="mt-5 leading-relaxed text-muted">
              {p.summary}
            </p>
            <ul data-meta className="mt-6 flex flex-wrap gap-2" aria-label="Tiedot">
              {[p.industry, p.year, ...p.tags.slice(0, 2)].map((t) => (
                <li key={t} className="rounded-full border border-line px-3.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted">
                  {t}
                </li>
              ))}
            </ul>
            <div data-meta className="mt-9 flex flex-wrap items-center gap-3">
              <MagneticButton href={`/asiakaskertomukset#${p.slug}`} variant="outline">
                Katso projekti <span aria-hidden>→</span>
              </MagneticButton>
              <div className="flex gap-2 lg:hidden">
                <button type="button" onClick={() => go(active - 1)} aria-label="Edellinen projekti" className="grid h-12 w-12 place-items-center rounded-full border border-line-strong">
                  ←
                </button>
                <button type="button" onClick={() => go(active + 1)} aria-label="Seuraava projekti" className="grid h-12 w-12 place-items-center rounded-full border border-line-strong">
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
