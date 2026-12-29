"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { demoBrand, type DemoFeature } from "./demoContent";

/*
 * Valokuvamainen puhelin (kehys: public/demo/puhelin.webp, näyttöalue läpinäkyvä)
 * ja sen näytöllä kuvitteellisen Hoitola Iltakasteen sivut. Mitat näytön sisällä
 * ovat cqw-yksiköissä (100cqw = näytön leveys), joten näkymä skaalautuu puhelimen koon mukana.
 */


const C = {
  bg: "#f4ede4",
  ink: "#2d241e",
  muted: "#85766a",
  line: "#e2d6c8",
  accent: "#b5694c",
  card: "#fbf7f2",
};

/** Ajastettu vaihelaskuri: kasvaa 0 → steps, kun näkymä on aktiivinen; nollautuu, kun se poistuu. */
function useSteps(on: boolean, delays: number[]) {
  const [step, setStep] = useState(0);
  const key = delays.join(",");
  useEffect(() => {
    if (!on) {
      const t = window.setTimeout(() => setStep(0), 450);
      return () => clearTimeout(t);
    }
    let acc = 0;
    const ts = key.split(",").map((d, i) => {
      acc += Number(d);
      return window.setTimeout(() => setStep(i + 1), acc);
    });
    return () => ts.forEach(clearTimeout);
  }, [on, key]);
  return step;
}

function StatusBar({ dark = false }: { dark?: boolean }) {
  const c = dark ? "#fff" : C.ink;
  return (
    <div className="absolute inset-x-0 top-0 z-30 flex h-[12.5cqw] items-center justify-between px-[8cqw] pt-[1.2cqw] text-[3.5cqw] font-semibold" style={{ color: c }}>
      <span>9.41</span>
      <span className="flex items-center gap-[1.4cqw]">
        <svg viewBox="0 0 18 12" className="h-[2.9cqw]" fill={c}><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
        <svg viewBox="0 0 16 12" className="h-[2.9cqw]" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round"><path d="M1.5 4.5a9.5 9.5 0 0 1 13 0M4 7.2a6 6 0 0 1 8 0" /><circle cx="8" cy="10" r="1.2" fill={c} stroke="none" /></svg>
        <svg viewBox="0 0 26 12" className="h-[3cqw]"><rect x="0.5" y="0.5" width="22" height="11" rx="3" fill="none" stroke={c} opacity="0.45" /><rect x="2" y="2" width="16" height="8" rx="1.8" fill={c} /><rect x="23.6" y="4" width="1.6" height="4" rx="0.8" fill={c} opacity="0.45" /></svg>
      </span>
    </div>
  );
}

function SiteHeader({ right }: { right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between px-[5.5cqw] pt-[14cqw] pb-[3cqw]">
      <div className="leading-none">
        <p className="font-serif text-[6.4cqw]" style={{ color: C.ink }}>Iltakaste</p>
        <p className="mt-[1cqw] font-mono text-[2.2cqw] uppercase tracking-[0.18em]" style={{ color: C.muted }}>Hoitola · Kallio</p>
      </div>
      {right ?? (
        <span className="flex flex-col gap-[1.2cqw]">
          <span className="block h-[0.5cqw] w-[6cqw] rounded-full" style={{ background: C.ink }} />
          <span className="block h-[0.5cqw] w-[4cqw] self-end rounded-full" style={{ background: C.ink }} />
        </span>
      )}
    </div>
  );
}

function Btn({ children, solid, className = "", style }: { children: ReactNode; solid?: boolean; className?: string; style?: React.CSSProperties }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full px-[5.5cqw] py-[3.2cqw] text-[3.5cqw] font-medium ${className}`}
      style={solid ? { background: C.accent, color: "#fff", ...style } : { border: `1px solid ${C.ink}33`, color: C.ink, ...style }}
    >
      {children}
    </span>
  );
}

/** Napautuksen merkki: pieni rengas, joka laajenee ja häviää */
function Tap({ show, className = "" }: { show: boolean; className?: string }) {
  return show ? <span aria-hidden className={`demo-tap pointer-events-none absolute z-20 ${className}`} /> : null;
}

/* ---------------- Näkymät ---------------- */

function Hero({ on, lang = "fi" }: { on: boolean; lang?: "fi" | "en" }) {
  const t =
    lang === "fi"
      ? { tag: "Kasvohoidot · Ripset · Kulmat", h: "Rauhallinen hetki ihollesi.", p: "Kasvohoidot, ripset ja kulmat Helsingin Kalliossa.", a: "Varaa aika", b: "Hoidot ja hinnat" }
      : { tag: "Facials · Lashes · Brows", h: "A calm moment for your skin.", p: "Facials, lashes and brows in Kallio, Helsinki.", a: "Book now", b: "Treatments & prices" };
  return (
    <>
      <div className="mx-[4cqw] overflow-hidden rounded-[5cqw]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/demo/vastaanotto.webp" alt="" loading="lazy" decoding="async" className={`h-[66cqw] w-full object-cover transition-transform duration-[6000ms] ease-out ${on ? "scale-105" : "scale-100"}`} />
      </div>
      <div className="px-[6cqw] pt-[5cqw]">
        <p className="font-mono text-[2.4cqw] uppercase tracking-[0.16em]" style={{ color: C.muted }}>{t.tag}</p>
        <h3 className="mt-[2.4cqw] font-serif text-[9.6cqw] leading-[1.02]" style={{ color: C.ink }}>{t.h}</h3>
        <p className="mt-[2.6cqw] text-[3.6cqw] leading-snug" style={{ color: C.muted }}>{t.p}</p>
        {/* Painikkeet samankokoisina vierekkäin */}
        <div className="mt-[5cqw] grid grid-cols-2 gap-[2.4cqw]">
          <span className="relative flex">
            <Btn solid className="w-full whitespace-nowrap">{t.a}</Btn>
            {/* Sama painalluksen ympyrä kuin ajanvarauksessa, toistuvana */}
            {on && lang === "fi" && <span aria-hidden className="demo-tap demo-tap-loop pointer-events-none absolute left-1/2 top-1/2 z-20" />}
          </span>
          <Btn className="w-full whitespace-nowrap !px-[3cqw]">{t.b}</Btn>
        </div>
        <p className="mt-[7cqw] font-mono text-[2.4cqw] uppercase tracking-[0.16em]" style={{ color: C.muted }}>{lang === "fi" ? "Suosituimmat" : "Most popular"}</p>
        <div className="mt-[2.6cqw] grid grid-cols-2 gap-[3cqw]">
          {[
            ["/demo/hoitohuone.webp", lang === "fi" ? "Klassinen kasvohoito" : "Classic facial", "89 €"],
            ["/demo/seerumi.webp", lang === "fi" ? "Kosteuttava syväpuhdistus" : "Hydrating deep cleanse", "109 €"],
          ].map(([src, n, p]) => (
            <span key={src} className="block overflow-hidden rounded-[4cqw]" style={{ background: C.card, border: `1px solid ${C.line}` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" decoding="async" className="h-[26cqw] w-full object-cover" />
              <span className="block px-[3cqw] py-[2.6cqw]">
                <span className="block text-[3cqw] leading-tight" style={{ color: C.ink }}>{n}</span>
                <span className="mt-[1cqw] block font-serif text-[4.2cqw]" style={{ color: C.ink }}>{p}</span>
              </span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

/** Avautumisanimaatio näytetään kerran sivun katselun aikana */
let introDone = false;

function Intro({ on }: { on: boolean }) {
  // 0 = logo piirtyy, 1 = verho nousee, 2 = poissa
  const [phase, setPhase] = useState(introDone ? 2 : 0);
  useEffect(() => {
    if (!on || phase === 2) return;
    const a = window.setTimeout(() => setPhase(1), 1900);
    const b = window.setTimeout(() => {
      setPhase(2);
      introDone = true;
    }, 2800);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [on, phase]);
  if (phase === 2) return null;
  const letters = "Iltakaste".split("");
  return (
    <div
      className="absolute inset-0 z-40 flex flex-col items-center justify-center rounded-b-[8cqw] transition-transform duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
      style={{ background: C.bg, transform: phase === 1 ? "translateY(-100%)" : "none" }}
    >
      <p className="font-serif text-[15cqw] leading-none" style={{ color: C.ink }}>
        {letters.map((l, i) => (
          <span
            key={i}
            className="inline-block transition-[opacity,transform] duration-700 ease-out"
            style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(3cqw)", transitionDelay: `${150 + i * 70}ms` }}
          >
            {l}
          </span>
        ))}
      </p>
      <span className="mt-[4cqw] block h-px w-[22cqw] origin-center transition-transform duration-[900ms] ease-out" style={{ background: C.accent, transform: on ? "scaleX(1)" : "scaleX(0)", transitionDelay: "800ms" }} />
      <p className="mt-[4cqw] font-mono text-[2.6cqw] uppercase tracking-[0.3em] transition-opacity duration-700" style={{ color: C.muted, opacity: on ? 1 : 0, transitionDelay: "1100ms" }}>
        Hoitola · Kallio
      </p>
    </div>
  );
}

function ScreenEtusivu({ on }: { on: boolean }) {
  const step = useSteps(on, [introDone ? 900 : 3500]);
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: C.bg }}>
      <Intro on={on} />
      <StatusBar />
      <SiteHeader />
      <Hero on={on} />
      {/* Kiinteä varauspalkki alareunassa */}
      <div
        className="absolute inset-x-[4cqw] bottom-[5cqw] flex items-center justify-between rounded-[5cqw] px-[4.5cqw] py-[3cqw] shadow-[0_8px_30px_-8px_rgba(45,36,30,0.35)] transition-all duration-700"
        style={{ background: C.ink, transform: step ? "translateY(0)" : "translateY(140%)", opacity: step ? 1 : 0 }}
      >
        <span className="text-[3.2cqw] leading-tight text-white/90">Vapaita aikoja<br /><span className="text-white/55">tällä viikolla</span></span>
        <span className="rounded-full px-[4.5cqw] py-[2.4cqw] text-[3.3cqw] font-medium text-white" style={{ background: C.accent }}>Varaa aika</span>
      </div>
    </div>
  );
}

function Screen3d({ on }: { on: boolean }) {
  const v = useRef<HTMLVideoElement>(null);
  // Video ladataan vasta, kun demo-osio lähestyy näkymää: se ei kilpaile sivun alun kanssa
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = v.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "150% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    if (on) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [on]);
  return (
    <div className="absolute inset-0 bg-[#d9cbbb]">
      {/* Pyörivä tuotepullo: Higgsfieldillä tehty silmukkavideo */}
      <video
        ref={v}
        src="/demo/pullo.mp4"
        poster="/demo/pullo.webp"
        muted
        loop
        playsInline
        preload={near ? "auto" : "none"}
        aria-hidden
        className="absolute inset-0 h-full w-full origin-bottom scale-[1.06] object-cover -translate-y-[4%]"
      />
      <StatusBar />
      <SiteHeader />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2d241e]/85 via-[#2d241e]/45 to-transparent px-[6cqw] pt-[22cqw] pb-[8cqw] text-white">
        <p className="font-mono text-[2.4cqw] uppercase tracking-[0.16em] text-white/70">Omat tuotteemme</p>
        <h3 className="mt-[2cqw] font-serif text-[9cqw] leading-none">Iltakaste-seerumi</h3>
        <p className="mt-[2.4cqw] text-[3.4cqw] text-white/75">Kosteuttava kasvoseerumi · 30 ml</p>
        <span className="mt-[4cqw] inline-flex rounded-full bg-white/90 px-[5cqw] py-[2.8cqw] text-[3.3cqw] font-medium" style={{ color: C.ink }}>Tutustu</span>
      </div>
    </div>
  );
}

const treatments = [
  ["Klassinen kasvohoito", "60 min", "89 €"],
  ["Kosteuttava syväpuhdistus", "75 min", "109 €"],
  ["Ripsien kestotaivutus", "60 min", "79 €"],
  ["Kulmien muotoilu ja värjäys", "30 min", "39 €"],
];

function ScreenHinnasto({ on }: { on: boolean }) {
  return (
    <div className="absolute inset-0" style={{ background: C.bg }}>
      <StatusBar dark />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/demo/hoitohuone.webp" alt="" loading="lazy" decoding="async" className="h-[58cqw] w-full object-cover" />
      <div className="absolute inset-x-0 top-0 h-[58cqw] bg-gradient-to-b from-black/35 to-transparent" />
      <div className="-mt-[8cqw] relative rounded-t-[7cqw] px-[6cqw] pt-[6cqw]" style={{ background: C.bg }}>
        <p className="font-mono text-[2.4cqw] uppercase tracking-[0.16em]" style={{ color: C.muted }}>Hoidot</p>
        <h3 className="mt-[1.5cqw] font-serif text-[8.4cqw] leading-none" style={{ color: C.ink }}>Hoidot ja hinnat</h3>
        <ul className="mt-[4cqw]">
          {treatments.map(([n, d, p], i) => (
            <li
              key={n}
              className="flex items-center justify-between border-b py-[3.4cqw] transition-all duration-700"
              style={{ borderColor: C.line, opacity: on ? 1 : 0, transform: on ? "none" : "translateY(5cqw)", transitionDelay: on ? `${250 + i * 130}ms` : "0ms" }}
            >
              <span>
                <span className="block text-[3.7cqw] font-medium" style={{ color: C.ink }}>{n}</span>
                <span className="mt-[0.6cqw] block text-[3cqw]" style={{ color: C.muted }}>{d}</span>
              </span>
              <span className="font-serif text-[5.4cqw]" style={{ color: C.ink }}>{p}</span>
            </li>
          ))}
        </ul>
        <p className="mt-[3cqw] text-[2.7cqw]" style={{ color: C.muted }}>Hinnat sisältävät arvonlisäveron.</p>
        <Btn solid className="mt-[4cqw] w-full">Varaa aika</Btn>
      </div>
    </div>
  );
}

const days = [["ma", "11"], ["ti", "12"], ["ke", "13"], ["to", "14"], ["pe", "15"]];
const times = ["10.00", "11.30", "12.30", "14.00", "15.30", "17.00"];

function ScreenAjanvaraus({ on }: { on: boolean }) {
  // 1 = päivä valittu, 2 = aika valittu, 3 = painiketta painettu, 4 = vahvistus
  const step = useSteps(on, [800, 900, 900, 500]);
  return (
    <div className="absolute inset-0" style={{ background: C.bg }}>
      <StatusBar />
      <SiteHeader right={<span className="text-[3.2cqw]" style={{ color: C.muted }}>Sulje</span>} />
      <div className="px-[6cqw]">
        <h3 className="font-serif text-[8.4cqw] leading-none" style={{ color: C.ink }}>Varaa aika</h3>
        <div className="mt-[4cqw] flex items-center justify-between rounded-[4cqw] border px-[4cqw] py-[3.2cqw]" style={{ borderColor: C.line, background: C.card }}>
          <span>
            <span className="block text-[3.6cqw] font-medium" style={{ color: C.ink }}>Klassinen kasvohoito</span>
            <span className="block text-[3cqw]" style={{ color: C.muted }}>60 min · 89 €</span>
          </span>
          <span className="text-[3cqw]" style={{ color: C.accent }}>Vaihda</span>
        </div>

        <p className="mt-[5.5cqw] text-[3.2cqw] font-medium" style={{ color: C.ink }}>Tammikuu 2027</p>
        <div className="mt-[2.4cqw] grid grid-cols-5 gap-[2cqw]">
          {days.map(([d, n], i) => {
            const sel = step >= 1 && i === 1;
            return (
              <span
                key={n}
                className="relative flex flex-col items-center rounded-[3.5cqw] py-[2.6cqw] transition-colors duration-300"
                style={{ background: sel ? C.ink : C.card, color: sel ? "#fff" : C.ink, border: `1px solid ${sel ? C.ink : C.line}` }}
              >
                <span className="text-[2.6cqw] opacity-70">{d}</span>
                <span className="text-[4.4cqw] font-medium">{n}</span>
                <Tap show={on && step === 1 && i === 1} className="left-1/2 top-1/2" />
              </span>
            );
          })}
        </div>

        <p className="mt-[5cqw] text-[3.2cqw] font-medium" style={{ color: C.ink }}>Vapaat ajat</p>
        <div className="mt-[2.4cqw] grid grid-cols-3 gap-[2cqw]">
          {times.map((t, i) => {
            const sel = step >= 2 && t === "12.30";
            const off = i === 1 || i === 4;
            return (
              <span
                key={t}
                className="relative rounded-full py-[2.6cqw] text-center text-[3.4cqw] transition-colors duration-300"
                style={{
                  background: sel ? C.accent : "transparent",
                  color: sel ? "#fff" : off ? `${C.muted}88` : C.ink,
                  border: `1px solid ${sel ? C.accent : C.line}`,
                  textDecoration: off ? "line-through" : "none",
                  opacity: step >= 1 ? 1 : 0.35,
                }}
              >
                {t}
                <Tap show={on && step === 2 && t === "12.30"} className="left-1/2 top-1/2" />
              </span>
            );
          })}
        </div>

        <span className="relative mt-[7cqw] block">
          <Btn solid className="w-full transition-opacity duration-300" style={{ opacity: step >= 2 ? 1 : 0.4, transform: step === 3 ? "scale(0.97)" : "none" }}>
            Vahvista varaus
          </Btn>
          <Tap show={on && step === 3} className="left-1/2 top-1/2" />
        </span>
      </div>

      {/* Vahvistus */}
      <div className="absolute inset-0 z-20 flex items-end transition-opacity duration-500" style={{ background: "rgba(45,36,30,0.35)", opacity: step >= 4 ? 1 : 0 }}>
        <div className="w-full rounded-t-[7cqw] px-[7cqw] pt-[7cqw] pb-[12cqw] text-center transition-transform duration-500" style={{ background: C.bg, transform: step >= 4 ? "none" : "translateY(100%)" }}>
          <span className="mx-auto flex h-[14cqw] w-[14cqw] items-center justify-center rounded-full" style={{ background: C.accent }}>
            <svg viewBox="0 0 24 24" className="h-[7cqw] w-[7cqw]" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
          </span>
          <p className="mt-[4cqw] font-serif text-[7.4cqw] leading-none" style={{ color: C.ink }}>Varaus vahvistettu</p>
          <p className="mt-[3cqw] text-[3.4cqw]" style={{ color: C.ink }}>Klassinen kasvohoito · ti 12.1. klo 12.30</p>
          <p className="mt-[1.6cqw] text-[3.2cqw]" style={{ color: C.muted }}>Lähetimme vahvistuksen sähköpostiisi.</p>
        </div>
      </div>
    </div>
  );
}

function ScreenHaku({ on }: { on: boolean }) {
  const step = useSteps(on, [700, 900]);
  const glow = (show: boolean) => ({
    boxShadow: show ? "0 0 0 1.5px rgba(181,105,76,0.55), 0 0 22px -4px rgba(181,105,76,0.45)" : "0 0 0 0 transparent",
    transition: "box-shadow 600ms ease",
  });
  return (
    <div className="absolute inset-0 bg-white text-[#202124]">
      <StatusBar />
      <div className="px-[4.5cqw] pt-[15cqw]">
        <div className="flex items-center gap-[3cqw] rounded-full bg-[#f1f3f4] px-[4.5cqw] py-[3.4cqw] text-[3.6cqw]">
          <svg viewBox="0 0 24 24" className="h-[4.4cqw] w-[4.4cqw] shrink-0" fill="none" stroke="#5f6368" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
          kauneushoitola kallio
        </div>
        <div className="mt-[3.5cqw] flex gap-[5cqw] border-b border-[#ebebeb] px-[1cqw] pb-[2.6cqw] text-[3.2cqw] text-[#5f6368]">
          <span className="border-b-2 border-[#202124] pb-[2cqw] font-medium text-[#202124]">Kaikki</span>
          <span>Kartat</span>
          <span>Kuvat</span>
          <span>Uutiset</span>
        </div>

        <div className="mt-[4cqw] rounded-[4cqw] border border-[#ebebeb] p-[4.5cqw]">
          <div className="flex items-center gap-[2.6cqw]">
            <span className="flex h-[7cqw] w-[7cqw] items-center justify-center rounded-full font-serif text-[4cqw] text-white" style={{ background: C.accent }}>I</span>
            <span className="leading-tight">
              <span className="block text-[3.3cqw]">{demoBrand.name}</span>
              <span className="block text-[2.8cqw] text-[#4d5156]">https://{demoBrand.domain}</span>
            </span>
          </div>
          <p className="mt-[2.6cqw] text-[4.6cqw] leading-snug text-[#1a0dab]">Hoitola Iltakaste – Kauneushoitola Kalliossa</p>
          <p className="mt-[1.6cqw] text-[3.2cqw] leading-snug text-[#4d5156]">Kasvohoidot, ripset ja kulmat Helsingin Kalliossa. Varaa aika verkossa.</p>

          <div className="-mx-[1.5cqw] mt-[2.4cqw] rounded-[2.4cqw] px-[1.5cqw] py-[1cqw] text-[3.2cqw]" style={glow(step >= 1)}>
            <span className="font-medium text-[#188038]">Avoinna</span>
            <span className="text-[#4d5156]"> · Sulkeutuu klo 18</span>
          </div>

          <div className="-mx-[1.5cqw] mt-[2cqw] flex flex-wrap gap-[1.8cqw] rounded-[2.4cqw] px-[1.5cqw] py-[1.2cqw]" style={glow(step >= 1)}>
            {["Hoidot ja hinnat", "Varaa aika", "Yhteystiedot"].map((s) => (
              <span key={s} className="rounded-full border border-[#dadce0] px-[3cqw] py-[1.6cqw] text-[3cqw] text-[#1a0dab]">{s}</span>
            ))}
          </div>

          <div className="-mx-[1.5cqw] mt-[2.6cqw] rounded-[2.4cqw] px-[1.5cqw]" style={glow(step >= 2)}>
            {[
              ["Kuinka kauan kasvohoito kestää?", "Klassinen kasvohoito kestää noin 60 minuuttia."],
              ["Voiko ajan varata verkossa?", "Kyllä, ajan voi varata suoraan verkkosivuilta."],
            ].map(([q, a], i) => (
              <div key={q} className="border-t border-[#ebebeb] py-[2.6cqw]">
                <p className="flex items-center justify-between text-[3.3cqw]">
                  {q}
                  <svg viewBox="0 0 24 24" className="h-[4cqw] w-[4cqw] transition-transform duration-500" style={{ transform: step >= 2 && i === 0 ? "rotate(180deg)" : "none" }} fill="none" stroke="#5f6368" strokeWidth="2.2"><path d="m6 9 6 6 6-6" /></svg>
                </p>
                <p className="overflow-hidden text-[3.1cqw] text-[#4d5156] transition-all duration-500" style={{ maxHeight: step >= 2 && i === 0 ? "12cqw" : "0", marginTop: step >= 2 && i === 0 ? "1.6cqw" : "0" }}>
                  {a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const aiAnswer =
  "Hoitola Iltakaste on Kalliossa toimiva kauneushoitola, joka tarjoaa kasvohoitoja, ripsien kestotaivutusta ja kulmien muotoilua. Ajan voi varata suoraan sen verkkosivuilta.";

function ScreenTekoaly({ on }: { on: boolean }) {
  const step = useSteps(on, [500, 700]);
  const [chars, setChars] = useState(0);
  useEffect(() => {
    if (!on || step < 2) {
      if (!on) {
        const t = window.setTimeout(() => setChars(0), 450);
        return () => clearTimeout(t);
      }
      return;
    }
    const id = window.setInterval(() => setChars((c) => (c >= aiAnswer.length ? c : c + 3)), 28);
    return () => clearInterval(id);
  }, [on, step]);
  const done = chars >= aiAnswer.length;
  return (
    <div className="absolute inset-0 bg-[#fafafa] text-[#1f1f1f]">
      <StatusBar />
      <div className="flex items-center justify-center gap-[2cqw] pt-[15cqw] pb-[3cqw] text-[3.6cqw] font-medium">
        <svg viewBox="0 0 24 24" className="h-[4.4cqw] w-[4.4cqw]" fill="#1f1f1f"><path d="M12 2c.6 4.8 2.7 7.4 8 8-5.3.6-7.4 3.2-8 8-.6-4.8-2.7-7.4-8-8 5.3-.6 7.4-3.2 8-8Z" /></svg>
        Tekoälyhaku
      </div>
      <div className="px-[5cqw]">
        <div className="ml-auto mt-[4cqw] w-fit max-w-[78%] rounded-[5cqw] rounded-br-[1.5cqw] bg-[#ececec] px-[4cqw] py-[3cqw] text-[3.5cqw] leading-snug transition-all duration-500" style={{ opacity: step >= 1 ? 1 : 0, transform: step >= 1 ? "none" : "translateY(4cqw)" }}>
          Missä voi varata kasvohoidon Kalliossa?
        </div>
        <div className="mt-[6cqw] flex gap-[3cqw] transition-opacity duration-500" style={{ opacity: step >= 2 ? 1 : 0 }}>
          <span className="mt-[0.5cqw] flex h-[7cqw] w-[7cqw] shrink-0 items-center justify-center rounded-full bg-[#1f1f1f]">
            <svg viewBox="0 0 24 24" className="h-[3.8cqw] w-[3.8cqw]" fill="#fff"><path d="M12 2c.6 4.8 2.7 7.4 8 8-5.3.6-7.4 3.2-8 8-.6-4.8-2.7-7.4-8-8 5.3-.6 7.4-3.2 8-8Z" /></svg>
          </span>
          <div>
            <p className="text-[3.6cqw] leading-relaxed">
              {aiAnswer.slice(0, chars)}
              {!done && step >= 2 && <span className="ml-[0.5cqw] inline-block h-[3.4cqw] w-[0.9cqw] translate-y-[0.4cqw] animate-pulse bg-[#1f1f1f]" />}
            </p>
            <span className="mt-[3cqw] inline-flex items-center gap-[1.6cqw] rounded-full border border-[#dedede] bg-white px-[3cqw] py-[1.6cqw] text-[3cqw] transition-opacity duration-500" style={{ opacity: done ? 1 : 0 }}>
              <span className="flex h-[4cqw] w-[4cqw] items-center justify-center rounded-full font-serif text-[2.6cqw] text-white" style={{ background: C.accent }}>I</span>
              {demoBrand.domain}
            </span>
          </div>
        </div>
      </div>
      <div className="absolute inset-x-[5cqw] bottom-[6cqw] rounded-full border border-[#e3e3e3] bg-white px-[5cqw] py-[3.6cqw] text-[3.4cqw] text-[#8a8a8a]">Kysy mitä tahansa</div>
    </div>
  );
}

function ScreenKieli({ on }: { on: boolean }) {
  const step = useSteps(on, [1100]);
  const en = step >= 1;
  const toggle = (
    <span className="relative flex rounded-full border p-[0.8cqw] text-[2.8cqw] font-medium" style={{ borderColor: C.line, background: C.card }}>
      <span className="absolute top-[0.8cqw] bottom-[0.8cqw] w-[8.4cqw] rounded-full transition-transform duration-500" style={{ background: C.ink, transform: en ? "translateX(8.4cqw)" : "none" }} />
      <span className="relative w-[8.4cqw] py-[1.2cqw] text-center transition-colors duration-500" style={{ color: en ? C.ink : "#fff" }}>FI</span>
      <span className="relative w-[8.4cqw] py-[1.2cqw] text-center transition-colors duration-500" style={{ color: en ? "#fff" : C.ink }}>EN</span>
      <Tap show={on && step === 1} className="right-[4cqw] top-1/2" />
    </span>
  );
  return (
    <div className="absolute inset-0" style={{ background: C.bg }}>
      <StatusBar />
      <SiteHeader right={toggle} />
      <div className="relative">
        <div className="transition-opacity duration-500" style={{ opacity: en ? 0 : 1 }}>
          <Hero on={false} lang="fi" />
        </div>
        <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: en ? 1 : 0 }}>
          <Hero on={false} lang="en" />
        </div>
      </div>
    </div>
  );
}

function ScreenLaitteet({ on }: { on: boolean }) {
  const step = useSteps(on, [600, 700]);
  return (
    <div className="absolute inset-0" style={{ background: C.bg }}>
      <StatusBar />
      {/* Selaimen osoiterivi */}
      <div className="px-[4cqw] pt-[13.5cqw]">
        <div className="relative flex items-center justify-center gap-[1.8cqw] rounded-[3.5cqw] bg-[#e9e1d7] py-[2.8cqw] text-[3.4cqw]" style={{ color: C.ink }}>
          <svg viewBox="0 0 24 24" className="h-[3.6cqw] w-[3.6cqw]" fill="none" stroke={C.ink} strokeWidth="2.2"><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>
          {demoBrand.domain}
          <Tap show={on && step === 1} className="left-[38%] top-1/2" />
        </div>
      </div>
      <div className="relative">
        <SiteHeader />
        <Hero on={false} />
        {/* Suojatun yhteyden ilmoitus */}
        <div
          className="absolute inset-x-[4cqw] top-[1cqw] z-10 rounded-[5cqw] px-[5cqw] py-[4.5cqw] shadow-[0_12px_40px_-10px_rgba(45,36,30,0.45)] transition-all duration-500"
          style={{ background: C.card, opacity: step >= 1 ? 1 : 0, transform: step >= 1 ? "none" : "translateY(-4cqw) scale(0.97)" }}
        >
          <div className="flex items-center gap-[3cqw]">
            <span className="flex h-[9cqw] w-[9cqw] items-center justify-center rounded-full bg-[#e4efe4]">
              <svg viewBox="0 0 24 24" className="h-[4.6cqw] w-[4.6cqw]" fill="none" stroke="#2f7a3f" strokeWidth="2.2"><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>
            </span>
            <span>
              <span className="block text-[3.8cqw] font-medium" style={{ color: C.ink }}>Yhteys on suojattu</span>
              <span className="block text-[3cqw]" style={{ color: C.muted }}>Tiedot kulkevat salattuina.</span>
            </span>
          </div>
          <div className="mt-[4cqw] grid grid-cols-3 gap-[2cqw] border-t pt-[4cqw] transition-opacity duration-500" style={{ borderColor: C.line, opacity: step >= 2 ? 1 : 0 }}>
            {[
              ["Puhelin", <rect key="p" x="8" y="3" width="8" height="18" rx="2" />],
              ["Tabletti", <rect key="t" x="5" y="3" width="14" height="18" rx="2" />],
              ["Tietokone", <path key="l" d="M5 5h14v10H5zM2.5 19h19" />],
            ].map(([n, icon]) => (
              <span key={n as string} className="flex flex-col items-center gap-[1.2cqw] text-[2.8cqw]" style={{ color: C.ink }}>
                <svg viewBox="0 0 24 24" className="h-[6cqw] w-[6cqw]" fill="none" stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round">{icon}</svg>
                {n}
                <svg viewBox="0 0 24 24" className="h-[3.4cqw] w-[3.4cqw]" fill="none" stroke="#2f7a3f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const screens: Record<DemoFeature["screen"], (p: { on: boolean }) => ReactNode> = {
  etusivu: ScreenEtusivu,
  "3d": Screen3d,
  hinnasto: ScreenHinnasto,
  ajanvaraus: ScreenAjanvaraus,
  haku: ScreenHaku,
  tekoaly: ScreenTekoaly,
  kieli: ScreenKieli,
  laitteet: ScreenLaitteet,
};

/** Puhelin: näytöt pinottuina, aktiivinen liukuu esiin alhaalta kuin sivua vierittäessä. */
export default function DemoPhone({ features, active, live }: { features: DemoFeature[]; active: number; live: boolean }) {
  // Puhelimen kuvat haetaan vasta, kun demo lähestyy näkymää: ne eivät kilpaile sivun alun latauksen kanssa
  const root = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  return (
    <div ref={root} aria-hidden className="relative aspect-[900/1838] h-full select-none">
      <div className="absolute left-[6.22%] top-[2.8%] h-[94.4%] w-[87.56%] overflow-hidden rounded-[14.4%/6.5%] bg-[#f4ede4] [container-type:inline-size]">
        {features.map((f, i) => {
          const Screen = screens[f.screen];
          const state = i === active ? "on" : i < active ? "past" : "next";
          return (
            <div
              key={f.screen}
              className="absolute inset-0 transition-[transform,opacity] duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] [backface-visibility:hidden]"
              style={{
                // Vain transform ja opacity: näytönohjain siirtää valmiita tasoja eikä piirrä uudelleen
                transform: state === "on" ? "translate3d(0,0,0)" : state === "past" ? "translate3d(0,-12%,0) scale(0.96)" : "translate3d(0,100%,0)",
                opacity: state === "past" ? 0 : 1,
                zIndex: i === active ? 2 : 1,
              }}
            >
              {/* Vain aktiivinen ja sen naapurit piirretään */}
              {near && Math.abs(i - active) <= 1 && <Screen on={live && i === active} />}
            </div>
          );
        })}
        {/* Lasin heijastus */}
        <div className="pointer-events-none absolute inset-0 z-40 bg-[linear-gradient(115deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.04)_28%,transparent_42%)]" />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {near && <img src="/demo/puhelin.webp" alt="" decoding="async" className="pointer-events-none absolute inset-0 z-50 h-full w-full" draggable={false} />}
    </div>
  );
}
