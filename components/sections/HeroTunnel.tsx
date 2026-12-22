"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import type { TunnelState } from "@/components/three/TunnelScene";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { motion } from "@/lib/motion";
import { TUNNEL, smooth } from "@/lib/tunnel";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// 3D-koodin lataus alkaa heti, kun sivun JavaScript suoritetaan (rinnakkain hydraation kanssa),
// jotta tunneli käynnistyy mahdollisimman nopeasti. Ei SSR:ää.
const loadScene = () => import("@/components/three/TunnelScene");
if (typeof window !== "undefined") void loadScene();
const TunnelScene = dynamic(loadScene, { ssr: false });

export type Phrase = { title: string; text: string };

type Props = {
  eyebrow: string;
  title: React.ReactNode;
  intro: string;
  phrases: Phrase[];
  images: { high: string[]; low: string[] };
};

/**
 * Etusivun hero: koko ruudun WebGL-tunneli, jota pitkin sukelletaan skrollaamalla,
 * sekä numeroidut lauseet, jotka ilmestyvät metallisen kiiltopyyhkäisyn kautta.
 * Tunnelin pohjalla hehkuvan renkaan sisään muodostuu Northglass-partikkelilogo,
 * jonka jälkeen tunneli häipyy mustaan ja sivu jatkuu seuraavaan osioon.
 */
export default function HeroTunnel({ eyebrow, title, intro, phrases, images }: Props) {
  const section = useRef<HTMLElement>(null);
  const state = useRef<TunnelState>({ progress: 0, px: 0, py: 0 });
  const { tier, reduced, webgl, small } = useDeviceTier();
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [index, setIndex] = useState(-1);
  const bar = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const splits = useRef(new Map<HTMLElement, HTMLElement[]>());

  // Hiiren parallaksi
  useEffect(() => {
    const move = (e: PointerEvent) => {
      state.current.px = (e.clientX / window.innerWidth) * 2 - 1;
      state.current.py = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // Renderöinti tauolle, kun hero ei ole näkyvissä
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Skrollin edistyminen → kamera + aktiivinen lause
  useGSAP(
    () => {
      if (reduced) return;
      const st = ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          state.current.progress = self.progress;
          const p = self.progress;
          if (bar.current) bar.current.style.transform = `scaleX(${p})`;
          if (hint.current) {
            const [a, b] = TUNNEL.hint;
            hint.current.style.opacity = String(smooth(a, a + 0.02, p) * (1 - smooth(b - 0.02, b, p)));
          }
          const i = TUNNEL.phrases.findIndex(([a, b]) => p >= a && p <= b);
          setIndex(i);
        },
      });
      // Johdanto häipyy, kun sukellus alkaa
      gsap.to("[data-intro]", {
        autoAlpha: 0,
        y: -60,
        filter: "blur(8px)",
        ease: "none",
        scrollTrigger: { trigger: section.current, start: "top top", end: "8% top", scrub: true },
      });
      gsap.to("[data-scrollhint]", {
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: section.current, start: "top top", end: "4% top", scrub: true },
      });
      return () => st.kill();
    },
    { scope: section, dependencies: [reduced] },
  );

  // Lauseiden sisään- ja ulostulo: kiiltopyyhkäisy + sumeasta terävöityvä kuvaus
  useGSAP(
    () => {
      if (reduced) return;
      const blocks = gsap.utils.toArray<HTMLElement>("[data-phrase]");
      blocks.forEach((el, i) => {
        const titleEl = el.querySelector<HTMLElement>("[data-shine]");
        const text = el.querySelector<HTMLElement>("[data-text]");
        const num = el.querySelector<HTMLElement>("[data-num]");
        gsap.killTweensOf([el, titleEl, num]);
        if (i === index) {
          let words: HTMLElement[] = [];
          if (text) {
            if (!splits.current.has(text)) {
              splits.current.set(text, SplitText.create(text, { type: "words", aria: "none" }).words as HTMLElement[]);
            }
            words = splits.current.get(text)!;
          }
          gsap
            .timeline()
            .set(el, { autoAlpha: 1, y: 0 })
            .fromTo(num, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.6, ease: motion.ease.out })
            .fromTo(
              titleEl,
              { clipPath: "inset(0 100% 0 0)", backgroundPosition: "100% 50%" },
              { clipPath: "inset(0 0% 0 0)", backgroundPosition: "0% 50%", duration: motion.duration.shine, ease: motion.ease.inOut },
              0.05,
            )
            .fromTo(
              words,
              { opacity: 0, filter: "blur(10px)", y: 6 },
              { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.8, stagger: 0.025, ease: motion.ease.soft },
              0.5,
            );
        } else {
          gsap.to(el, { autoAlpha: 0, y: -24, duration: 0.45, ease: "power2.in" });
        }
      });
    },
    { scope: section, dependencies: [index, reduced] },
  );

  // Tunneli käynnistyy heti hydraation jälkeen kaikilla laitteilla (kevyillä laitteilla kevyempänä versiona)
  const showCanvas = webgl && tier;
  // Kuvien tarkkuus näytön leveyden mukaan (sama jako kuin esilatauksessa alla)
  const imgs = small ? images.low : images.high;
  const preload = (
    <>
      {images.high.map((src) => (
        <link key={src} rel="preload" as="image" href={src} media="(min-width: 768px)" crossOrigin="anonymous" />
      ))}
      {images.low.map((src) => (
        <link key={src} rel="preload" as="image" href={src} media="(max-width: 767px)" crossOrigin="anonymous" />
      ))}
    </>
  );

  // ----- Vähennetty liike: ei sukellusta, sisältö tavallisena tekstinä -----
  if (reduced) {
    return (
      <section ref={section} aria-label="Esittely" className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-60">
          <div className="hero-poster absolute inset-0" />
          {showCanvas && <TunnelScene state={state} tier={tier!} images={imgs} still onReady={() => setReady(true)} />}
          <div className="absolute inset-0 bg-ink/50" />
        </div>
        <div className="container-x flex min-h-dvh flex-col justify-center gap-6 pt-[var(--nav-h)]">
          <p className="label">{eyebrow}</p>
          <h1 className="display max-w-[14ch] text-[clamp(3.2rem,10vw,9.5rem)]">{title}</h1>
          <p className="max-w-xl text-lg text-muted">{intro}</p>
        </div>
        <ol className="container-x grid gap-12 pb-[var(--section-y)] md:grid-cols-2 xl:grid-cols-4">
          {phrases.map((ph, i) => (
            <li key={ph.title}>
              <span className="label">0{i + 1}</span>
              <h2 className="display text-shine mt-3 text-[clamp(2.2rem,4vw,3.5rem)] [background-position:0%_50%]">{ph.title}</h2>
              <p className="mt-4 text-muted">{ph.text}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section ref={section} aria-label="Esittely" className="relative h-[620vh] md:h-[720vh]">
      {preload}
      <div className="sticky top-0 h-dvh overflow-hidden">
        {/* Ensimmäinen näkymä: kevyt CSS-tausta, joka näkyy ja liikkuu heti ennen WebGL:ää */}
        <div aria-hidden className="hero-poster hero-poster-live absolute inset-0" />

        {showCanvas && (
          <div
            aria-hidden
            className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
          >
            <TunnelScene state={state} tier={tier!} images={imgs} active={active} onReady={() => setReady(true)} />
          </div>
        )}

        {/* Vinjetti tekstin luettavuuteen */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(5,5,6,0.75)_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/90 to-transparent" />

        {/* Johdanto (h1) */}
        <div data-intro className="container-x isolate absolute inset-x-0 bottom-[12vh] z-10 md:bottom-[14vh]">
          <div
            aria-hidden
            className="pointer-events-none absolute -left-20 -top-24 -z-10 h-[150%] w-[85%] bg-[radial-gradient(ellipse_at_30%_55%,rgba(5,5,6,0.85)_0%,rgba(5,5,6,0.55)_45%,transparent_72%)]"
          />
          <p className="label">{eyebrow}</p>
          <h1 className="display mt-5 max-w-[13ch] text-[clamp(3.2rem,10.5vw,10rem)]">{title}</h1>
          <p className="mt-6 max-w-lg text-[1.05rem] leading-relaxed text-muted md:text-lg">{intro}</p>
        </div>

        {/* Numeroidut lauseet */}
        {phrases.map((ph, i) => (
          <div
            key={ph.title}
            data-phrase
            className={`invisible absolute isolate z-10 w-full max-w-[69rem] px-[var(--gutter)] opacity-0 ${
              i % 2 === 0 ? "bottom-[14vh] left-0" : "right-0 md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:text-right"
            } ${i % 2 === 1 ? (i === phrases.length - 1 ? "top-[calc(var(--nav-h)+3vh)]" : "bottom-[14vh]") : ""}`}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-x-16 -inset-y-28 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(5,5,6,0.88)_0%,rgba(5,5,6,0.6)_45%,transparent_72%)]"
            />
            <p data-num className={`label flex items-center gap-3 ${i % 2 === 0 ? "" : "md:justify-end"}`}>
              <span className="text-fg">0{i + 1}</span>
              <span className="h-px w-10 bg-line-strong" />
              <span>0{phrases.length}</span>
            </p>
            <h2 data-shine className="display text-shine mt-5 text-[clamp(3.45rem,12.6vw,5.5rem)] md:text-[clamp(4.8rem,8.75vw,9.9rem)]">
              {ph.title}
            </h2>
            <p data-text className={`mt-6 max-w-[44rem] text-[1.27rem] leading-relaxed text-muted md:text-[1.55rem] ${i % 2 === 1 ? "md:ml-auto" : ""}`}>
              {ph.text}
            </p>
          </div>
        ))}

        {/* Skrollausvihje ja edistymispalkki */}
        <div data-scrollhint className="absolute bottom-6 right-[var(--gutter)] z-10 hidden items-center gap-3 md:flex">
          <span className="label">Skrollaa ja sukella sisään</span>
          <span aria-hidden className="relative h-10 w-px overflow-hidden bg-line">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollhint_1.8s_ease-in-out_infinite] bg-fg" />
          </span>
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 z-10 h-px bg-line">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-fg/70" />
        </div>

        {/* Vihje partikkelilogon kohdalla */}
        <p
          ref={hint}
          aria-hidden
          className="label pointer-events-none absolute inset-x-0 bottom-[7vh] z-10 text-center opacity-0"
        >
          <span className="[@media(hover:none)]:hidden">Vie hiiri päälle hajottaaksesi · Vedä pyörittääksesi</span>
          <span className="hidden [@media(hover:none)]:inline">Kosketa hajottaaksesi · Vedä pyörittääksesi</span>
        </p>
      </div>
    </section>
  );
}
