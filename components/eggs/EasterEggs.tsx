"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { currentSeason, type Season } from "@/lib/season";
import { preloaderBusy } from "@/lib/preloaderState";
import { prefersReducedMotion } from "@/lib/motion";

// Efektien koodi ladataan vasta, kun efekti tarvitaan: ne eivät hidasta sivun avautumista
const ShootingStar = dynamic(() => import("./ShootingStar"), { ssr: false });
const Aurora = dynamic(() => import("./Aurora"), { ssr: false });
const Snow = dynamic(() => import("./Snow"), { ssr: false });
const Fireworks = dynamic(() => import("./Fireworks"), { ssr: false });
const Bats = dynamic(() => import("./Bats"), { ssr: false });

const IDLE_MS = 30000;
const WORD = "revontulet";

/** Juhlapäivien hehku taivaan yläosassa (staattinen liukuväri, ei suodattimia) */
const glow: Partial<Record<Season, string>> = {
  juhannus: "radial-gradient(120% 70% at 50% -10%, rgba(255,205,150,0.13), rgba(255,190,140,0.05) 45%, transparent 75%)",
  halloween: "radial-gradient(60% 45% at 85% 0%, rgba(255,130,40,0.14), rgba(255,110,30,0.04) 50%, transparent 80%)",
  itsenaisyys: "radial-gradient(110% 60% at 50% -10%, rgba(120,165,255,0.14), rgba(200,220,255,0.05) 45%, transparent 75%)",
  uusivuosi: "radial-gradient(110% 55% at 50% -10%, rgba(255,215,150,0.08), transparent 70%)",
};

// Yöviesti näytetään kerran sivulatausta kohden (ei tallenneta mitään laitteelle)
let nightShown = false;

/** Sivuston piilotetut yllätykset: tähdenlento, revontulet, juhlapäivien teemat ja yöviesti. */
export default function EasterEggs() {
  const [season, setSeason] = useState<Season | null>(null);
  const [star, setStar] = useState(0);
  const [aurora, setAurora] = useState(false);
  const [night, setNight] = useState(false);
  const busy = useRef({ star: false, aurora: false });

  // Juhlapäivän teema
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- päivämäärä luetaan vain selaimessa
    setSeason(currentSeason());
  }, []);

  // Tähdenlento, kun kävijä on ollut 30 s koskematta sivuun
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let last = performance.now();
    const active = () => (last = performance.now());
    const ev = ["pointermove", "pointerdown", "wheel", "scroll", "keydown", "touchstart"] as const;
    ev.forEach((e) => window.addEventListener(e, active, { passive: true }));
    const iv = window.setInterval(() => {
      if (busy.current.star || document.hidden || preloaderBusy()) return;
      if (performance.now() - last > IDLE_MS) {
        busy.current.star = true;
        setStar((n) => n + 1);
      }
    }, 1000);
    return () => {
      clearInterval(iv);
      ev.forEach((e) => window.removeEventListener(e, active));
    };
  }, []);

  // Revontulet, kun kävijä kirjoittaa sanan "revontulet" (ei lomakekentissä)
  useEffect(() => {
    let buf = "";
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key.length !== 1) return;
      buf = (buf + e.key.toLowerCase()).slice(-WORD.length);
      if (buf === WORD && !busy.current.aurora) {
        busy.current.aurora = true;
        setAurora(true);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  // Yövieras: klo 00–04 pieni viesti hetkeksi
  useEffect(() => {
    if (nightShown) return;
    const h = new Date().getHours();
    if (h >= 4 && !new URLSearchParams(window.location.search).has("yo")) return;
    nightShown = true;
    const t1 = window.setTimeout(() => setNight(true), 4000);
    const t2 = window.setTimeout(() => setNight(false), 13000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const moving = !prefersReducedMotion();
  return (
    <>
      {season && glow[season] && <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[70vh]" style={{ background: glow[season] }} />}
      {moving && season === "joulu" && <Snow />}
      {moving && season === "uusivuosi" && <Fireworks />}
      {moving && season === "halloween" && <Bats />}
      {star > 0 && (
        <ShootingStar
          key={star}
          onDone={() => {
            busy.current.star = false;
            setStar(0);
          }}
        />
      )}
      {aurora && (
        <Aurora
          onDone={() => {
            busy.current.aurora = false;
            setAurora(false);
          }}
        />
      )}
      <div
        role="status"
        aria-live="polite"
        onClick={() => setNight(false)}
        className={`fixed z-[45] flex items-center gap-2 rounded-full border border-line bg-ink/90 px-4 py-2 text-[0.85rem] text-fg shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)] transition-[opacity,transform] duration-500 ease-out max-lg:left-1/2 max-lg:bottom-[calc(5.4rem+max(0.6rem,env(safe-area-inset-bottom)))] max-lg:-translate-x-1/2 lg:bottom-6 lg:left-6 ${
          night ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        {night && (
          <>
            <span aria-hidden className="text-dim">
              ☾
            </span>
            <span className="whitespace-nowrap">Myöhäinen ilta? Vastaamme aamulla.</span>
          </>
        )}
      </div>
    </>
  );
}
