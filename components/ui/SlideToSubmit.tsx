"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  /** Kutsutaan, kun nuppi on liu'utettu loppuun (tai painettu näppäimistöllä) */
  onComplete: () => void;
  /** Lähetys käynnissä: nuppi pysyy lopussa ja näyttää latauksen */
  busy?: boolean;
  /** Kasvata arvoa palauttaaksesi nupin alkuun (esim. virheellinen lomake) */
  resetKey?: number;
  label?: string;
  busyLabel?: string;
};

/**
 * Liu'utettava lähetyspainike puhelimelle: nuppi vedetään vasemmalta oikealle, jotta
 * lomake ei lähde vahingossa. Kesken jäänyt veto palaa joustaen alkuun.
 */
export default function SlideToSubmit({ onComplete, busy = false, resetKey = 0, label = "Liu'uta lähettääksesi", busyLabel = "Lähetetään…" }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLButtonElement>(null);
  const start = useRef<{ px: number; x: number } | null>(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [done, setDone] = useState(false);
  const [maxW, setMaxW] = useState(0);

  const max = () => {
    const t = track.current, k = knob.current;
    return t && k ? t.clientWidth - k.offsetWidth - 12 : 0;
  };

  // Palautus alkuun, kun vanhempi pyytää (esim. lomakkeessa virheitä)
  const [seenReset, setSeenReset] = useState(resetKey);
  if (seenReset !== resetKey) {
    setSeenReset(resetKey);
    setDone(false);
    setX(0);
  }

  // Leveyden muuttuessa valmis nuppi pysyy lopussa
  useEffect(() => {
    if (!done) return;
    const onResize = () => setX(max());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [done]);

  const finish = () => {
    setDone(true);
    setX(max());
    navigator.vibrate?.(12);
    onComplete();
  };

  const down = (e: React.PointerEvent) => {
    if (done || busy) return;
    setMaxW(max());
    start.current = { px: e.clientX, x };
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    if (!start.current) return;
    setX(Math.min(max(), Math.max(0, start.current.x + e.clientX - start.current.px)));
  };
  const up = () => {
    if (!start.current) return;
    start.current = null;
    setDragging(false);
    if (x >= max() * 0.88) finish();
    else setX(0);
  };

  const progress = maxW > 0 ? x / maxW : 0;
  const locked = done || busy;

  return (
    <div
      ref={track}
      // Koko painike suurenee kimmoisasti, kun liu'utus alkaa, ja palaa joustaen
      // Lasinen ja kiiltävä kuten alapalkki (.tabbar antaa kaarevan heijastuksen ja valojuovat)
      className={`slide-track tabbar relative flex h-[4.25rem] w-full select-none items-center overflow-hidden rounded-full border bg-gradient-to-b from-[rgba(60,60,68,0.06)] to-[rgba(20,20,24,0.07)] p-1.5 shadow-[0_12px_40px_-10px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.34),inset_0_-1px_0_rgba(255,255,255,0.12),inset_0_0_0_0.5px_rgba(255,255,255,0.06)] backdrop-blur-[2px] backdrop-saturate-[1.9] backdrop-brightness-[1.08] [text-shadow:0_1px_8px_rgba(0,0,0,0.8)] [touch-action:pan-y] transition-[transform,border-color] motion-reduce:transition-none ${
        dragging
          ? "scale-[1.04] border-white/[0.32] duration-300 ease-[cubic-bezier(0.3,1.8,0.45,1)]"
          : "scale-100 border-white/[0.2] duration-[650ms] ease-[cubic-bezier(0.3,1.9,0.4,1)]"
      }`}
    >
      {/* Täyttö nupin perässä */}
      <span
        aria-hidden
        className={`absolute inset-y-1.5 left-1.5 rounded-full border border-white/[0.1] bg-gradient-to-b from-white/[0.1] to-white/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] ${dragging ? "" : "transition-[width] duration-500 ease-[cubic-bezier(0.3,1.6,0.45,1)]"}`}
        style={{ width: `calc(${x}px + 3.25rem)` }}
      />
      <span
        aria-hidden
        className="slide-label pointer-events-none absolute inset-0 grid place-items-center pl-14 text-[0.95rem] font-medium"
        style={{ opacity: locked ? 1 : 1 - progress * 1.4 }}
      >
        {locked ? busyLabel : label}
      </span>
      <button
        ref={knob}
        type="button"
        aria-label={busy ? busyLabel : "Lähetä viesti"}
        disabled={busy}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClick={(e) => {
          // Näppäimistöllä (Enter/välilyönti) lähetys onnistuu suoraan; kosketus vaatii liu'utuksen
          if (e.detail === 0 && !locked) finish();
        }}
        // Nuppi on lasinen helmi kuten alapalkin valintapilleri, vain kirkkaampi
        className={`tab-pill relative z-[1] grid !opacity-100 h-[3.25rem] w-[3.25rem] shrink-0 cursor-grab place-items-center rounded-full border border-white/[0.35] bg-gradient-to-b from-white/[0.34] to-white/[0.08] text-fg shadow-[0_8px_24px_-8px_rgba(0,0,0,0.7),0_0_22px_-6px_rgba(255,255,255,0.35),inset_0_1px_0_rgba(255,255,255,0.6),inset_0_-1px_0_rgba(255,255,255,0.15)] backdrop-blur-[3px] active:cursor-grabbing [touch-action:none] ${
          dragging ? "scale-[1.06]" : "transition-[transform] duration-[600ms] ease-[cubic-bezier(0.3,1.6,0.45,1)]"
        }`}
        style={{ transform: `translateX(${x}px)${dragging ? " scale(1.06)" : ""}` }}
      >
        {busy ? (
          <span aria-hidden className="h-5 w-5 animate-spin rounded-full border-2 border-white/25 border-t-white" />
        ) : (
          <svg aria-hidden viewBox="0 0 24 24" className="relative h-5 w-5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            {done ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M5 12h14M13 6l6 6-6 6" />}
          </svg>
        )}
      </button>
    </div>
  );
}
