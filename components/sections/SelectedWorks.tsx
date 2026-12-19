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
 * Valitut työt: osio lukittuu paikalleen ja alaspäin skrollaaminen liikuttaa
 * projekteja vaakasuunnassa oikealle – yksi työ kerrallaan. Kun kaikki työt on
 * käyty läpi, sivu jatkuu taas normaalisti alaspäin.
 * Vasemmalla viivainnavigaatio, keskellä 3D-perspektiivissä kääntyvä kortti
 * ja oikealla projektin nimi kiiltopyyhkäisyllä.
 */
export default function SelectedWorks({ projects, index = "03", title = "Valitut työt.", text }: Props) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const [horizontal, setHorizontal] = useState(false);
  const [near, setNear] = useState(false);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);
  const total = projects.length;

  // Kuvat ladataan, kun osio lähestyy (vaakasuunnassa piilossa olevat eivät muuten latautuisi ajoissa)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Lukitus + vaakaskrollaus (ei, jos käyttäjä on pyytänyt vähemmän liikettä)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const t = track.current;
        const v = viewport.current;
        if (!t || !v || total < 2) return;
        setHorizontal(true);
        // Jokainen työ on radan levyinen (scrollWidth ei kelpaa, koska muunnokset kasvattavat sitä)
        const distance = () => (total - 1) * v.clientWidth;

        let idle = 0;
        // Kohdistus: kun skrollaus pysähtyy kesken siirtymän, liu'utaan skrollaussuunnassa
        // seuraavaan työhön (pieni liike palaa takaisin). Toteutettu itse, koska
        // ScrollTriggerin snap ja Lenis ottavat yhteen.
        const snap = () => {
          const s = st.current;
          if (!s || !s.isActive) return;
          const x = s.progress * (total - 1);
          const target = Math.max(0, Math.min(total - 1, s.direction > 0 ? Math.ceil(x - 0.15) : Math.floor(x + 0.15)));
          if (Math.abs(x - target) < 0.005) return;
          const y = s.start + (s.end - s.start) * (target / (total - 1));
          const l = lenisRef.current;
          if (l) l.scrollTo(y, { duration: 0.7, easing: (k) => 1 - Math.pow(1 - k, 3) });
          else window.scrollTo({ top: y, behavior: "smooth" });
        };

        const tween = gsap.to(t, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: stage.current,
            start: "top top",
            // Kapealla näytöllä skrollimatkaa pidennetään, jotta jokainen työ ehtii näkyä
            end: () => `+=${Math.max(distance(), (total - 1) * window.innerHeight * 0.6)}`,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              window.clearTimeout(idle);
              idle = window.setTimeout(snap, 160);
              setActive(Math.round(self.progress * (total - 1)));
              if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
        st.current = tween.scrollTrigger ?? null;


        // Lepoasennossa työn vasen reuna on radan vasemmassa reunassa (L), leveys on radan leveys (W)
        const L = () => v.getBoundingClientRect().left;
        const W = () => v.clientWidth;

        // Kortit kääntyvät sisään oikealta ja ulos vasemmalle vaakaliikkeen mukana
        gsap.utils.toArray<HTMLElement>("[data-slide]", t).forEach((slide, i) => {
          const card = slide.querySelector<HTMLElement>("[data-card]");
          const info = slide.querySelector<HTMLElement>("[data-info]");
          if (i > 0) {
            gsap.fromTo(
              card,
              { rotateY: -24, z: -160, opacity: 0.35 },
              {
                rotateY: 0,
                z: 0,
                opacity: 1,
                ease: "none",
                scrollTrigger: { trigger: slide, containerAnimation: tween, start: "left right", end: () => `left ${L()}px`, scrub: true },
              },
            );
            gsap.fromTo(
              info,
              { x: 140, opacity: 0 },
              {
                x: 0,
                opacity: 1,
                ease: "none",
                scrollTrigger: { trigger: slide, containerAnimation: tween, start: () => `left ${L() + W() * 0.6}px`, end: () => `left ${L()}px`, scrub: true },
              },
            );
          }
          if (i < total - 1) {
            gsap.to(card, {
              rotateY: 24,
              z: -160,
              opacity: 0.35,
              ease: "none",
              immediateRender: false,
              scrollTrigger: { trigger: slide, containerAnimation: tween, start: () => `left ${L()}px`, end: () => `left ${L() - W()}px`, scrub: true },
            });
          }
        });

        return () => {
          window.clearTimeout(idle);
          setHorizontal(false);
          st.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [total] },
  );

  // Aktiivisen projektin nimi piirtyy kiiltopyyhkäisyllä
  useGSAP(
    () => {
      if (prefersReducedMotion() || !horizontal) return;
      const name = root.current?.querySelector<HTMLElement>(`[data-slide="${active}"] [data-name]`);
      if (!name) return;
      gsap.fromTo(
        name,
        { clipPath: "inset(0 100% 0 0)", backgroundPosition: "100% 50%" },
        { clipPath: "inset(0 0% 0 0)", backgroundPosition: "0% 50%", duration: motion.duration.shine, ease: motion.ease.inOut },
      );
    },
    { scope: root, dependencies: [active, horizontal] },
  );

  // Kortti kallistuu hiiren mukaan (sisempi kerros, jotta ei riitele skrollin käännön kanssa)
  useEffect(() => {
    const el = stage.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || prefersReducedMotion()) return;
    const tilts = Array.from(el.querySelectorAll<HTMLElement>("[data-tilt]"));
    const setters = tilts.map((c) => ({
      c,
      rx: gsap.quickTo(c, "rotationX", { duration: 0.8, ease: "power3.out" }),
      ry: gsap.quickTo(c, "rotationY", { duration: 0.8, ease: "power3.out" }),
    }));
    const move = (e: PointerEvent) => {
      setters.forEach(({ c, rx, ry }) => {
        const r = c.getBoundingClientRect();
        if (r.right < 0 || r.left > window.innerWidth) return;
        const x = (e.clientX - (r.left + r.width / 2)) / r.width;
        const y = (e.clientY - (r.top + r.height / 2)) / r.height;
        ry(gsap.utils.clamp(-12, 12, x * 14));
        rx(gsap.utils.clamp(-8, 8, -y * 10));
      });
    };
    const leave = () => setters.forEach(({ rx, ry }) => (rx(0), ry(0)));
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  // Navigaatio vierittää sivua niin, että haluttu työ liukuu esiin
  const go = (i: number) => {
    const next = Math.max(0, Math.min(total - 1, i));
    const s = st.current;
    if (horizontal && s) {
      const y = s.start + (s.end - s.start) * (next / (total - 1));
      if (lenis) lenis.scrollTo(y, { duration: 1.2 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    } else {
      document.getElementById(`tyo-${projects[next].slug}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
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

      <div ref={stage} className={`relative ${horizontal ? "h-dvh overflow-hidden" : "py-16"}`}>
        <div className={`container-x flex w-full gap-12 ${horizontal ? "h-full items-center" : ""}`}>
          {/* Viivainnavigaatio (pysyy paikallaan, työt liukuvat sen ohi) */}
          <nav aria-label="Projektit" className="hidden w-[13rem] shrink-0 lg:block">
            <ol>
              {projects.map((proj, i) => {
                const on = horizontal && i === active;
                return (
                  <li key={proj.slug}>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={on ? "true" : undefined}
                      className={`group flex w-full items-center gap-3 py-2.5 text-left transition-colors ${on ? "text-fg" : "text-dim hover:text-fg"}`}
                    >
                      <span
                        aria-hidden
                        className={`h-px bg-current transition-all duration-500 ease-[var(--ease-out-expo)] ${on ? "w-10" : "w-4 group-hover:w-7"}`}
                      />
                      <span className="font-mono text-[0.68rem] tracking-[0.16em]">{pad(i + 1)}</span>
                      <span className="whitespace-nowrap text-sm">{proj.name}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            {/* Viivaimen asteikko + edistyminen */}
            <div aria-hidden className="mt-6 flex gap-[5px]">
              {Array.from({ length: 28 }, (_, i) => (
                <span key={i} className={`w-px bg-line-strong ${i % 4 === 0 ? "h-4" : "h-2"}`} />
              ))}
            </div>
          </nav>

          {/* Vaakasuuntainen rata: yksi työ kerrallaan */}
          <div ref={viewport} className={`relative min-w-0 flex-1 ${horizontal ? "[overflow-x:clip]" : ""}`}>
            <div ref={track} className={`flex ${horizontal ? "will-change-transform" : "flex-col gap-24"}`}>
              {projects.map((proj, i) => (
                <article
                  key={proj.slug}
                  id={`tyo-${proj.slug}`}
                  data-slide={i}
                  aria-label={`${proj.name} (${i + 1}/${total})`}
                  className="grid w-full shrink-0 grid-cols-[minmax(0,1fr)] items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]"
                >
                  {/* Kääntyvä projektikortti */}
                  <div className="[perspective:1600px]">
                    <div data-card className="[transform-style:preserve-3d]">
                      <div
                        data-tilt
                        className="relative aspect-[16/9] w-full overflow-hidden rounded-[1.5rem] border border-line-strong bg-ink-3 shadow-[0_60px_120px_-40px_rgba(0,0,0,0.9)] [transform-style:preserve-3d] will-change-transform"
                      >
                        <Image
                          src={proj.image}
                          alt={`${proj.name} – ${proj.industry.toLowerCase()}sivuston konsepti`}
                          fill
                          sizes="(min-width: 1024px) 55vw, 92vw"
                          className="object-cover object-top"
                          loading={near ? "eager" : "lazy"}
                        />
                        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-white/10" />
                        {proj.concept && (
                          <span className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-white backdrop-blur">
                            Konsepti
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Projektin tiedot */}
                  <div data-info>
                    <p className="label">
                      <span className="text-fg">{pad(i + 1)}</span> / {pad(total)}
                    </p>
                    <h3 data-name className="display text-shine mt-5 text-[clamp(2.4rem,5vw,4.6rem)] [background-position:0%_50%]">
                      {proj.name}
                    </h3>
                    <p className="mt-5 leading-relaxed text-muted">{proj.summary}</p>
                    <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tiedot">
                      {[proj.industry, proj.year, ...proj.tags.slice(0, 2)].map((t) => (
                        <li key={t} className="rounded-full border border-line px-3.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted">
                          {t}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-9">
                      <MagneticButton href={`/asiakaskertomukset#${proj.slug}`} variant="outline">
                        Katso projekti <span aria-hidden>→</span>
                      </MagneticButton>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Edistymispalkki ja vihje */}
        {horizontal && (
          <div aria-hidden className="container-x absolute inset-x-0 bottom-6 flex items-center gap-4 md:bottom-8">
            <span className="label shrink-0">
              <span className="text-fg">{pad(active + 1)}</span> / {pad(total)}
            </span>
            <div className="h-px flex-1 bg-line">
              <div ref={bar} className="h-full origin-left scale-x-0 bg-fg/70" />
            </div>
            <span className="label hidden shrink-0 md:inline">Skrollaa →</span>
          </div>
        )}
      </div>
    </section>
  );
}
