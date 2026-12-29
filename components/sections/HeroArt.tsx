"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useDeviceTier, useIdleMount } from "@/hooks/useDeviceTier";
import { loadGate } from "@/lib/loadGate";
import GemPoster from "@/components/sections/GemPoster";

const HeroGlass = dynamic(() => import("@/components/three/HeroGlass"), { ssr: false });

/**
 * Alasivujen heron tausta ja 3D-lasitimantti:
 * ajelehtivat valoläiskät, pistekenttä timantin ympärillä, hiirtä seuraava valokeila,
 * latauksen valopyyhkäisy sekä WebGL-timantti kiertoratoineen.
 * Laitteilla, joissa on näytönohjain, 3D-timantti käynnistyy heti. Ilman näytönohjainta (ohjelmallinen 3D)
 * se käynnistyy vasta kävijän ensimmäisestä liikkeestä, ja siihen asti näkyy kevyt pyörivä timanttikuva.
 */
export default function HeroArt() {
  const { tier, reduced, webgl, small, software } = useDeviceTier();
  const idle = useIdleMount(150);
  const afterInput = useIdleMount(150, true);
  const ready = software ? afterInput : idle;
  const [shown, setShown] = useState(false);
  const spinFrom = useRef<number | null>(null);
  const onSpin = useCallback((t: number | null) => {
    spinFrom.current = t;
  }, []);
  const onShown = useCallback(() => setShown(true), []);
  const spot = useRef<HTMLDivElement>(null);
  const gateDone = useRef<(() => void) | null>(null);
  // 3D-timantti käynnistyy vasta latausruudun jälkeen; jos latausruutu on silti vielä näkyvissä, se odottaa ensimmäisiä ruutuja
  useEffect(() => {
    if (!tier || !webgl || (software && !ready) || gateDone.current) return;
    gateDone.current = loadGate.expect();
    const safety = setTimeout(() => gateDone.current?.(), 7000);
    return () => clearTimeout(safety);
  }, [tier, webgl, software, ready]);

  // Hiirtä seuraava valokeila: päivitetään CSS-muuttujia suoraan ilman uudelleenpiirtoa
  useEffect(() => {
    const el = spot.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = host.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
        el.style.opacity = "1";
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <>
      {/* Valoläiskät: pehmeys on laskettu suoraan liukuväriin (sama lopputulos kuin aiempi blur-suodatin). Suodatin
          pakotti puhelimen laskemaan sumennuksen uudelleen joka ruudussa timantin kanssa, mikä nyki. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute will-change-transform right-[-10vw] top-[-12vh] h-[70vh] w-[70vh] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.072),rgba(255,255,255,0.062)_16%,rgba(255,255,255,0.0415)_32%,rgba(255,255,255,0.0195)_48%,rgba(255,255,255,0.0041)_64%,transparent_72%)] md:motion-safe:animate-[hero-drift_22s_ease-in-out_infinite]" />
        <div className="absolute will-change-transform bottom-[-20vh] right-[18vw] h-[60vh] w-[60vh] rounded-full bg-[radial-gradient(circle,rgba(200,210,225,0.036),rgba(200,210,225,0.0325)_16%,rgba(200,210,225,0.0228)_32%,rgba(200,210,225,0.0121)_48%,rgba(200,210,225,0.0044)_64%,transparent_76%)] md:motion-safe:animate-[hero-drift_28s_ease-in-out_-9s_infinite_reverse]" />
        <div className="hero-dots absolute inset-0 will-change-transform md:motion-safe:animate-[hero-grid-pulse_7s_ease-in-out_infinite]" />
        <div className="absolute inset-y-0 left-0 w-[40%] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.06)_45%,rgba(255,255,255,0.1)_50%,rgba(255,255,255,0.06)_55%,transparent)] opacity-0 motion-safe:animate-[hero-sweep_2.6s_cubic-bezier(0.22,1,0.36,1)_0.5s_1_both]" />
      </div>
      <div
        ref={spot}
        aria-hidden
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-700 [background:radial-gradient(520px_circle_at_var(--mx,70%)_var(--my,40%),rgba(255,255,255,0.06),transparent_60%)]"
      />
      {tier && (
        <div
          aria-hidden
          className="pointer-events-none absolute isolate will-change-transform right-[-22vw] top-[calc(var(--nav-h)-6vh)] h-[92vw] w-[92vw] opacity-70 md:right-[-6vw] md:top-[calc(var(--nav-h)-10vh)] md:h-[min(64vw,58rem)] md:w-[min(64vw,58rem)] md:opacity-100"
        >
          {(software || !webgl) && <GemPoster small={small} still={reduced} hidden={shown} onSpin={onSpin} />}
          {webgl && ready && <HeroGlass tier={tier} still={reduced} spinFrom={spinFrom} onShown={onShown} onReady={() => gateDone.current?.()} />}
        </div>
      )}
      {/* Pehmeä häivytys heron alareunaan, jottei valo ja 3D katkea terävästi seuraavaan osioon */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[22vh] bg-gradient-to-t from-ink to-transparent will-change-transform" />
    </>
  );
}
