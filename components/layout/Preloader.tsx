"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useLenis } from "@/components/providers/SmoothScroll";
import type { LoadState } from "@/components/three/PreloaderGem";

// 3D-timantti ladataan erikseen; siihen asti näkyy kevyt SVG-timantti samassa kohdassa
const PreloaderGem = dynamic(() => import("@/components/three/PreloaderGem"), { ssr: false });

const MIN_MS = 1800;
const MAX_MS = 6000;

/**
 * Latausanimaatio jokaisella sivun täydellä latauksella (saapuminen ja päivitys): logon timantti täyttyy lasilla alhaalta ylös todellisen
 * latauksen tahdissa (fontit, kuvat ja 3D). Valmiina kärki välähtää ja kamera sukeltaa timantin
 * läpi sivulle. Sivustolla liikuttaessa (sivulta toiselle) ei näytetä, koska layout ei lataudu uudelleen.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<SVGRectElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<"load" | "flash" | "exit" | "gone">("load");
  const [use3d, setUse3d] = useState(false);
  const [ready3d, setReady3d] = useState(false);
  const load = useRef<LoadState>({ p: 0, phase: "load", at: 0 });
  const lenis = useLenis();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.style.overflow = "hidden";
    // 3D vain, jos laite tukee WebGL:ää eikä liikettä ole rajoitettu
    let webgl = false;
    try {
      webgl = !!document.createElement("canvas").getContext("webgl2");
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- päätetään vain selaimessa
    if (webgl && !reduced) setUse3d(true);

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
      const creep = 0.25 * (1 - Math.exp(-el / 1500));
      target = Math.min(0.95, 0.08 + creep + (fontsDone ? 0.3 : 0) + (loadDone ? 0.35 : 0));
      const ready = (fontsDone && loadDone && el > MIN_MS) || el > MAX_MS;
      if (ready) target = 1;
      shown += (target - shown) * (target === 1 ? 0.12 : 0.06);
      if (target === 1 && shown > 0.995) shown = 1;
      fill.current?.setAttribute("y", String(75 - 150 * shown));
      fill.current?.setAttribute("height", String(150 * shown + 5));
      if (pct.current) pct.current.textContent = String(Math.round(shown * 100));
      load.current.p = shown;
      if (shown >= 1 && !finished) {
        finished = true;
        setPhase("flash");
        load.current.phase = "flash";
        load.current.at = performance.now();
        setTimeout(() => {
          setPhase("exit");
          load.current.phase = "exit";
          load.current.at = performance.now();
        }, reduced ? 0 : 520);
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
      {use3d && (
        <div aria-hidden className={`absolute inset-0 transition-opacity duration-700 ${ready3d ? "opacity-100" : "opacity-0"}`}>
          <PreloaderGem state={load} onReady={() => setReady3d(true)} small={typeof window !== "undefined" && window.innerWidth < 768} />
        </div>
      )}
      {/* Valkoinen välähdys sukelluksen alussa */}
      <div aria-hidden className={`pointer-events-none absolute inset-0 bg-white opacity-0 ${phase === "exit" ? "lataus-salama" : ""}`} />
      <svg
        viewBox="-60 -80 120 160"
        aria-hidden
        className={`lataus-timantti relative w-[min(38vw,11rem)] overflow-visible transition-opacity duration-500 ${ready3d ? "!opacity-0" : ""} ${phase === "exit" ? "is-exit" : ""} ${phase === "flash" || phase === "exit" ? "is-flash" : ""}`}
      >
        <defs>
          <clipPath id="lataus-tayttö">
            <rect ref={fill} x="-70" y="80" width="140" height="0" />
          </clipPath>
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
