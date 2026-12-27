"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { loadGate } from "@/lib/loadGate";

const MIN_MS = 3000; // timantin täyttö kestää vähintään tämän
const MAX_MS = 9000; // hitaallakin yhteydellä sivu aukeaa viimeistään tässä

/**
 * Latausanimaatio jokaisella sivun täydellä latauksella (saapuminen ja päivitys): logon timantti täyttyy lasilla alhaalta ylös todellisen
 * latauksen tahdissa (fontit, kuvat ja 3D). Valmiina kärki välähtää ja timantti sukeltaa kohti katsojaa.
 * Tarkoituksella kevyt SVG (ei WebGL:ää): näytönohjain on koko latauksen ajan vapaana valmistelemaan oikeaa sivua,
 * eli 3D-näkymien varjostimet käännetään ja tekstuurit ladataan ennen kuin latausruutu poistuu. Sivustolla liikuttaessa (sivulta toiselle) ei näytetä, koska layout ei lataudu uudelleen.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<SVGRectElement>(null);
  const level = useRef<SVGGElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<"load" | "flash" | "exit" | "gone">("load");
  const lenis = useLenis();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.style.overflow = "hidden";
    // Todellinen eteneminen: fontit 30 %, sivun kuvat ja skriptit (load) 60 %, loput aika
    let target = 0.08;
    let fontsDone = false;
    let loadDone = document.readyState === "complete";
    document.fonts?.ready.then(() => (fontsDone = true));
    const onLoad = () => (loadDone = true);
    window.addEventListener("load", onLoad);

    const t0 = performance.now();
    let shown = 0;
    let raf = 0;
    let finished = false;
    const tick = (now: number) => {
      const el = now - t0;
      // Hidas hiipiminen eteenpäin, jottei palkki seiso paikallaan
      // Täyttö etenee tasaisesti vähimmäisajassa, mutta pysähtyy välitasoille, kunnes
      // fontit, sivun tiedostot ja 3D-näkymät (latausportti) ovat oikeasti valmiita
      const gate = loadGate.settled(now);
      const cap = 0.3 + (fontsDone ? 0.2 : 0) + (loadDone ? 0.25 : 0) + (gate ? 0.25 : 0);
      const creep = 0.04 * (1 - Math.exp(-el / 3000)); // ettei palkki seiso täysin paikallaan
      target = Math.min(0.99, Math.min(el / MIN_MS, cap) + (cap < 1 ? creep : 0));
      const ready = (fontsDone && loadDone && gate && el > MIN_MS) || el > MAX_MS;
      if (ready) target = 1;
      shown += (target - shown) * (target === 1 ? 0.12 : 0.06);
      if (target === 1 && shown > 0.995) shown = 1;
      fill.current?.setAttribute("y", String(75 - 150 * shown));
      fill.current?.setAttribute("height", String(150 * shown + 5));
      // Hehkuva pinta kulkee täytön yläreunassa (vain siirto, ei uudelleenpiirtoa)
      level.current?.setAttribute("transform", `translate(0 ${75 - 150 * shown})`);
      if (pct.current) pct.current.textContent = String(Math.round(shown * 100));
      if (shown >= 1 && !finished) {
        finished = true;
        setPhase("flash");
        setTimeout(() => setPhase("exit"), reduced ? 0 : 520);
        setTimeout(() => {
          setPhase("gone");
          document.documentElement.style.overflow = "";
          window.dispatchEvent(new Event("ng-lataus-valmis"));
        }, reduced ? 300 : 1750);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", onLoad);
      document.documentElement.style.overflow = "";
    };
  }, []);

  // Sujuva vieritys pysäytetään latauksen ajaksi
  useEffect(() => {
    if (!lenis) return;
    if (phase === "gone") lenis.start();
    else lenis.stop();
  }, [lenis, phase]);

  if (phase === "gone") return null;

  return (
    <div
      ref={root}
      id="lataus"
      role="status"
      aria-label="Sivua ladataan"
      className={`fixed inset-0 z-[200] grid place-items-center bg-ink transition-opacity duration-[700ms] ease-out ${
        phase === "exit" ? "pointer-events-none opacity-0 delay-[550ms]" : "opacity-100"
      }`}
    >
      {/* Pehmeä hehku timantin takana: staattinen liukuväri, ei animaatiota */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[min(90vw,34rem)] w-[min(90vw,34rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.08),transparent_62%)]" />
      {/* Valkoinen välähdys sukelluksen alussa */}
      <div aria-hidden className={`pointer-events-none absolute inset-0 bg-white opacity-0 ${phase === "exit" ? "lataus-salama" : ""}`} />
      <svg
        viewBox="-60 -80 120 160"
        aria-hidden
        className={`lataus-timantti relative w-[min(38vw,11rem)] overflow-visible ${phase === "exit" ? "is-exit" : ""} ${phase === "flash" || phase === "exit" ? "is-flash" : ""}`}
      >
        <defs>
          <clipPath id="lataus-tayttö">
            <rect ref={fill} x="-70" y="80" width="140" height="0" />
          </clipPath>
          <clipPath id="lataus-muoto">
            <path d="M0-75 50 0 0 75-50 0Z" />
          </clipPath>
          <linearGradient id="lataus-pinta" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lataus-lasi" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".55" stopColor="#9aa0aa" />
            <stop offset="1" stopColor="#3a3d44" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1" className="lataus-viivat">
          <path d="M0-75 50 0 0 75-50 0Z" />
          <path d="M-50 0H50M0-75V75M0-75-20 0 0 75M0-75 20 0 0 75" />
        </g>
        <g clipPath="url(#lataus-tayttö)">
          <path d="M0-75 50 0 0 75-50 0Z" fill="url(#lataus-lasi)" opacity=".9" />
          <g fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="1">
            <path d="M0-75 50 0 0 75-50 0Z" />
            <path d="M-50 0H50M0-75-20 0 0 75M0-75 20 0 0 75" />
          </g>
        </g>
        {/* Täytön pinta: ohut valoviiva, joka nousee täytön mukana */}
        <g clipPath="url(#lataus-muoto)" className={phase === "load" ? "" : "opacity-0"}>
          <g ref={level} transform="translate(0 75)">
            <rect x="-50" y="-0.8" width="100" height="1.6" fill="url(#lataus-pinta)" />
          </g>
        </g>
        <g className="lataus-valahdys" transform="translate(0 -75)">
          <path d="M0-26V26M-26 0H26" stroke="#fff" strokeWidth="1.2" />
          <circle r="5" fill="#fff" />
        </g>
      </svg>
      <p className={`absolute inset-x-0 bottom-[14%] text-center font-mono text-xs tracking-[0.3em] text-muted transition-opacity duration-300 ${phase === "load" ? "" : "opacity-0"}`}>
        LADATAAN <span ref={pct} className="text-fg">0</span> %
      </p>
    </div>
  );
}
