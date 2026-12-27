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
import { scrollGate, useLenis, type ScrollGateData } from "@/components/providers/SmoothScroll";
import { TUNNEL, smooth } from "@/lib/tunnel";
import { loadGate } from "@/lib/loadGate";
import MagneticButton from "@/components/ui/MagneticButton";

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
  /** Pienoisnumerot heron alalaidassa (luottamusluvut) */
  stats?: { value: string; label: string }[];
  /** Puhelimen pelkistetty, keskitetty johdanto: lyhyt yläteksti, lyhyt johdanto ja luvut yhdellä rivillä */
  mobile?: { eyebrow: string; intro: string; line: string; cta: { label: string; href: string } };
};

/**
 * Etusivun hero: koko ruudun WebGL-tunneli, jota pitkin sukelletaan skrollaamalla,
 * sekä numeroidut lauseet, jotka ilmestyvät metallisen kiiltopyyhkäisyn kautta.
 * Tunnelin pohjalla hehkuvan renkaan sisään muodostuu Northglass-partikkelilogo,
 * jonka jälkeen tunneli häipyy mustaan ja sivu jatkuu seuraavaan osioon.
 */
/** Tiivis numerorivi heron johdannon alla. */
function HeroStats({ stats }: { stats: { value: string; label: string }[] }) {
  return (
    <dl className="relative isolate mt-7 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-4 border-t border-line-strong pt-5 md:mt-9 md:max-w-[50rem] md:grid-cols-4 md:gap-x-10 md:pt-6 xl:max-w-[56rem]">
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-x-10 -bottom-10 -top-4 -z-10 bg-[radial-gradient(ellipse_at_40%_50%,rgba(5,5,6,0.8)_0%,rgba(5,5,6,0.5)_50%,transparent_75%)]"
      />
      {stats.map((s) => (
        <div key={s.label} data-hero-stat className="flex flex-col-reverse">
          <dt className="label mt-2 !text-[0.66rem] md:!text-[0.7rem]">{s.label}</dt>
          <dd className="font-serif text-[1.9rem] leading-none md:text-[clamp(2rem,2.6vw,2.6rem)]">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Heron yläteksti korostettuna; " — " jälkeinen osa omalle rivilleen puhelimella. */
function Eyebrow({ text }: { text: string }) {
  const [main, rest] = text.split(" — ");
  return (
    <p className="label !text-[0.82rem] leading-snug !tracking-[0.18em] md:!text-[1rem]">
      {main}
      {rest && (
        <>
          <span className="hidden md:inline"> — </span>
          <span className="block md:inline">{rest}</span>
        </>
      )}
    </p>
  );
}

export default function HeroTunnel({ eyebrow, title, intro, phrases, images, stats, mobile }: Props) {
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

  // Askellus: yksi skrollaus, pyyhkäisy tai näppäinpainallus vie aina vain seuraavaan lauseeseen
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis || reduced) return;
    const el = section.current;
    if (!el) return;
    const QUIET = 180; // ms ilman rullatapahtumia = uusi ele
    const s = { animating: false, needQuiet: false, lastWheel: 0, touchAcc: 0, touchFired: false };
    const stopsPx = () => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      const range = el.offsetHeight - window.innerHeight;
      return TUNNEL.stops.map((p) => Math.round(top + range * p));
    };
    const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    /** Palauttaa "free", jos skrollaus saa jatkua normaalisti, muuten käsittelee askeleen. */
    const decide = (dir: number, predicted: number): "free" | "handled" => {
      const stops = stopsPx();
      const first = stops[0];
      const last = stops[stops.length - 1];
      const y = lenis.animatedScroll;
      if (dir > 0) {
        if (y >= last - 2 || y < first - 2) return "free";
      } else {
        if (y <= first + 2) return "free";
        if (y > last + 2 && predicted > last) return "free";
      }
      const target =
        dir > 0 ? stops.find((v) => v > y + 2) : [...stops].reverse().find((v) => v < y - 2);
      if (target === undefined) return "free";
      s.animating = true;
      const dist = Math.abs(target - y);
      lenis.scrollTo(target, {
        duration: Math.min(1.5, 0.7 + dist / 1800),
        easing: easeInOut,
        lock: true,
        force: true,
        onComplete: () => {
          s.animating = false;
          s.needQuiet = true;
        },
      });
      return "handled";
    };

    scrollGate.current = ({ deltaX, deltaY, event }: ScrollGateData) => {
      if (event.ctrlKey) return true;
      const swallow = () => {
        if (event.cancelable) event.preventDefault();
        return false;
      };
      if (event.type === "wheel") {
        if (Math.abs(deltaX) > Math.abs(deltaY) || deltaY === 0) return true;
        const now = performance.now();
        const gap = now - s.lastWheel;
        s.lastWheel = now;
        if (s.animating) return swallow();
        if (s.needQuiet) {
          if (gap < QUIET) return swallow();
          s.needQuiet = false;
        }
        return decide(Math.sign(deltaY), lenis.targetScroll + deltaY) === "free" ? true : swallow();
      }
      // Kosketus: yksi pyyhkäisy = yksi askel
      if (event.type === "touchstart") {
        s.touchAcc = 0;
        s.touchFired = false;
        return true;
      }
      if (event.type === "touchmove") {
        if (s.animating || s.touchFired) return swallow();
        s.touchAcc += deltaY;
        const dir = Math.sign(s.touchAcc);
        const stops = stopsPx();
        const y = window.scrollY;
        const inZone = dir > 0 ? y >= stops[0] - 2 && y < stops[stops.length - 1] - 2 : y > stops[0] + 2 && y <= stops[stops.length - 1] + 2;
        if (!inZone) return true;
        if (Math.abs(s.touchAcc) < 30) return swallow();
        s.touchFired = true;
        decide(dir, y + s.touchAcc);
        return swallow();
      }
      return true;
    };

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName))) return;
      const down = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
      const up = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (!down && !up) return;
      if (s.animating) {
        e.preventDefault();
        return;
      }
      const dir = down ? 1 : -1;
      if (decide(dir, lenis.animatedScroll + dir * window.innerHeight) === "handled") e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      scrollGate.current = null;
      window.removeEventListener("keydown", onKey);
    };
  }, [lenis, reduced]);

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
      // Numerot nousevat esiin yksi kerrallaan heti latauksen jälkeen
      gsap.from("[data-hero-stat]", { opacity: 0, y: 14, duration: 0.8, ease: "power3.out", stagger: 0.09, delay: 0.5 });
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
  // Latausruutu odottaa, kunnes tunneli on käännetty ja sen kuvat siirretty näytönohjaimelle
  const gateDone = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!showCanvas || gateDone.current) return;
    gateDone.current = loadGate.expect();
  }, [showCanvas]);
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
          {showCanvas && <TunnelScene state={state} tier={tier!} images={imgs} still onReady={() => { gateDone.current?.(); setReady(true); }} />}
          <div className="absolute inset-0 bg-ink/50" />
        </div>
        <div className="container-x flex min-h-dvh flex-col justify-center gap-6 pt-[var(--nav-h)]">
          <Eyebrow text={eyebrow} />
          <h1 className="display max-w-[14ch] text-[clamp(3.2rem,10vw,9.5rem)]">{title}</h1>
          <p className="max-w-xl text-lg text-muted">{intro}</p>
          {stats && <HeroStats stats={stats} />}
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
    // Negatiivinen alamarginaali = logon häivytyksen pituus (7 % skrollialueesta):
    // seuraava osio nousee tunnelin päälle jo häivytyksen aikana eikä väliin jää mustaa.
    <section ref={section} aria-label="Esittely" className="relative -mb-[36vh] h-[620vh] md:-mb-[43vh] md:h-[720vh]">
      {preload}
      <div className="sticky top-0 h-dvh overflow-hidden">
        {/* Ensimmäinen näkymä: kevyt tunnelikuva samassa asennossa kuin WebGL-tunnelin ensimmäinen ruutu */}
        <div aria-hidden className="hero-poster absolute inset-0" />

        {showCanvas && (
          <div
            aria-hidden
            className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
          >
            <TunnelScene
              state={state}
              tier={tier!}
              images={imgs}
              active={active}
              onReady={() => {
                gateDone.current?.();
                state.current.revealedAt = performance.now();
                setReady(true);
              }}
            />
          </div>
        )}

        {/* Vinjetti tekstin luettavuuteen */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(5,5,6,0.75)_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/90 to-transparent" />

        {/* Johdanto (h1) */}
        {/* Puhelimella keskitetty ja pelkistetty: otsikko keskellä, yksi painike, luvut yhdellä rivillä alhaalla */}
        <div
          data-intro
          className={`container-x isolate absolute inset-x-0 z-10 md:bottom-[9vh] ${
            mobile ? "max-md:inset-y-0 max-md:flex max-md:flex-col max-md:items-center max-md:justify-center max-md:pb-14 max-md:text-center [@media(max-height:700px)]:max-md:pb-24" : "bottom-[12vh]"
          }`}
        >
          <div
            aria-hidden
            className={`pointer-events-none absolute -z-10 md:-inset-x-10 md:-bottom-16 md:-top-24 md:-left-24 md:right-[18%] md:bg-[radial-gradient(ellipse_at_38%_50%,rgba(5,5,6,0.9)_0%,rgba(5,5,6,0.66)_52%,transparent_78%)] ${
              mobile
                ? "max-md:inset-0 max-md:bg-[radial-gradient(ellipse_90%_55%_at_50%_47%,rgba(5,5,6,0.9)_0%,rgba(5,5,6,0.62)_55%,rgba(5,5,6,0.35)_100%)]"
                : "-inset-x-10 -bottom-16 -top-24 bg-[radial-gradient(ellipse_at_40%_50%,rgba(5,5,6,0.86)_0%,rgba(5,5,6,0.6)_50%,transparent_76%)]"
            }`}
          />
          <div className={mobile ? "max-md:hidden" : ""}>
            <Eyebrow text={eyebrow} />
          </div>
          {mobile && <p className="label !text-[0.7rem] !tracking-[0.26em] md:hidden">{mobile.eyebrow}</p>}
          <h1 className={`display mt-5 max-w-[13ch] text-[clamp(3.2rem,10.5vw,10rem)] ${mobile ? "max-md:mt-4 max-md:max-w-none max-md:text-[clamp(2.9rem,14.5vw,3.8rem)] max-md:leading-[0.94]" : ""}`}>
            {title}
          </h1>
          <p className={`mt-6 max-w-lg text-[1.05rem] leading-relaxed text-muted md:text-lg ${mobile ? "max-md:hidden" : ""}`}>{intro}</p>
          {mobile && (
            <>
              <p className="mt-5 max-w-[30ch] text-[1rem] leading-relaxed text-muted md:hidden">{mobile.intro}</p>
              <MagneticButton href={mobile.cta.href} variant="solid" className="mt-8 !px-8 md:hidden">
                {mobile.cta.label}
              </MagneticButton>
            </>
          )}
          {stats && (
            <div className={mobile ? "max-md:hidden" : ""}>
              <HeroStats stats={stats} />
            </div>
          )}
        </div>
        {mobile && (
          <div
            data-scrollhint
            className="absolute inset-x-0 bottom-[calc(5.6rem+env(safe-area-inset-bottom))] [@media(max-height:700px)]:bottom-[calc(5.2rem+env(safe-area-inset-bottom))] z-10 flex flex-col items-center gap-3 md:hidden"
          >
            <p className="label whitespace-nowrap !text-[0.6rem] !tracking-[0.2em] max-[380px]:!text-[0.56rem] max-[380px]:!tracking-[0.1em]">{mobile.line}</p>
            <span aria-hidden className="relative h-8 w-px [@media(max-height:700px)]:hidden overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollhint_1.8s_ease-in-out_infinite] bg-fg" />
            </span>
          </div>
        )}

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
            <p data-text className={`mt-6 max-w-[40rem] text-[1.1rem] leading-relaxed text-muted md:text-[1.32rem] ${i % 2 === 1 ? "md:ml-auto" : ""}`}>
              {ph.text}
            </p>
          </div>
        ))}

        {/* Skrollausvihje ja edistymispalkki */}
        <div data-scrollhint className="absolute bottom-[9vh] right-[var(--gutter)] z-10 hidden items-end gap-3 md:flex">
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
