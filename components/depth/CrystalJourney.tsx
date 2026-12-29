"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useDeviceTier, useIdleMount } from "@/hooks/useDeviceTier";
import { loadGate } from "@/lib/loadGate";
import { subscribeQuiet } from "@/lib/quietBg";
import type { JourneyState } from "@/components/three/CrystalWorld";

const CrystalWorld = dynamic(() => import("@/components/three/CrystalWorld"), { ssr: false });


const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/**
 * Etusivun kristallimatka (tietokone): lasikristalli leijuu sisällön takana, ja vieritys lennättää
 * kameraa sen ympäri pysäkiltä toiselle – jokainen osio on oma pysäkkinsä. Osion ajan kamera
 * viipyy (kiertää vain vähän), osioiden välissä se lentää uuteen kulmaan, ja lopuksi se sukeltaa
 * kristallin sisään ennen yhteydenottoa. Puhelimella ja vähennetyllä liikkeellä ei piirretä mitään.
 */
export default function CrystalJourney({
  children,
  home = false,
  dim = 1,
}: {
  children: ReactNode;
  /** Etusivun käsin sommiteltu kamerapolku */
  home?: boolean;
  /** Timantin näkyvyys 0–1 (tekstipainotteisilla sivuilla himmeämpi) */
  dim?: number;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const state = useRef<JourneyState>({ k: 0, drift: 0, mx: 0, my: 0 });
  const { tier, reduced, webgl } = useDeviceTier();
  const ready = useIdleMount(400, true);
  const [desktop, setDesktop] = useState(false);
  const [active, setActive] = useState(false);
  const [shown, setShown] = useState(false);
  const warmed = useRef(false);
  const [sections, setSections] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const enabled = desktop && !reduced && webgl && !!tier;
  // Latausruutu odottaa, että kristallin varjostimet on käännetty, ettei heron timantti nyi sen jälkeen
  const gateDone = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!enabled || !ready || gateDone.current) return;
    gateDone.current = loadGate.expect();
    const safety = setTimeout(() => gateDone.current?.(), 6000);
    return () => clearTimeout(safety);
  }, [enabled, ready]);

  useEffect(() => {
    if (!enabled || !ready) return;
    const w = wrap.current, c = content.current, l = layer.current;
    if (!w || !c || !l) return;

    // Osioiden rajat sivun koordinaateissa (päivitetään koon muuttuessa ja ScrollTriggerin päivittyessä)
    let marks: { a: number; b: number }[] = [];
    let wrapTop = 0, wrapBottom = 0;
    const measure = () => {
      const vh = window.innerHeight, y = window.scrollY;
      const kids = (Array.from(c.children) as HTMLElement[]).filter((el) => el.offsetHeight > 0);
      setSections(kids.length);
      marks = kids.map((el) => {
        const r = el.getBoundingClientRect();
        const a = r.top + y - vh * 0.3;
        return { a, b: Math.max(a + 1, r.bottom + y - vh * 0.7) };
      });
      const wr = w.getBoundingClientRect();
      wrapTop = wr.top + y;
      wrapBottom = wr.bottom + y;
    };
    measure();
    ScrollTrigger.addEventListener("refresh", measure);
    window.addEventListener("resize", measure);

    let target = 0, cur = 0, drift = 0, raf = 0;
    const compute = () => {
      const y = window.scrollY, vh = window.innerHeight, n = marks.length, last = n;
      let k = 0, dr = 0;
      if (n === 0) return { k, dr };
      if (y < marks[0].a) k = 0;
      else {
        k = n - 1;
        for (let i = 0; i < n; i++) {
          const m = marks[i];
          if (y <= m.b) {
            if (y >= m.a) {
              k = i;
              dr = (y - m.a) / (m.b - m.a) - 0.5;
            } else {
              const p = marks[i - 1];
              k = i - 1 + smooth((y - p.b) / (m.a - p.b));
            }
            break;
          }
          if (i === n - 1) {
            // Viimeisen osion jälkeen sukellus kristallin sisään
            k = n - 1 + smooth((y - m.b) / (vh * 0.45)) * (last - (n - 1));
            dr = 0.5;
          }
        }
      }
      return { k, dr };
    };

    // Näkyvyys: kenttä häivyy esiin osioiden alkaessa ja pois sukelluksen jälkeen
    const fade = () => {
      const y = window.scrollY, vh = window.innerHeight;
      const fin = smooth((y + vh - wrapTop - vh * 0.15) / (vh * 0.7));
      const out = 1 - smooth((y - (wrapBottom - vh * 0.7)) / (vh * 0.45));
      quietK += ((quiet ? 0 : 1) - quietK) * 0.08;
      if (quietK < 0.005) quietK = 0;
      const op = Math.min(fin, out) * dim * quietK;
      l.style.opacity = String(op);
      seen = op > 0.003;
      sync();
    };
    // Piirretään vain, kun kenttä on oikeasti näkyvissä (läpinäkymättömyys > 0). Muuten näkymätön
    // kristalli veisi näytönohjaimelta tehoa heron 3D-timantilta. Ensimmäiset ruudut piirretään
    // kuitenkin heti, jotta varjostimet kääntyvät jo latausruudun aikana.
    let seen = false, inView = false, last: boolean | null = null;
    // Hiljaisissa osioissa ([data-quiet-bg]) kristalli häipyy ja sen piirtäminen pysähtyy
    let quiet = false, quietK = 1;
    const unQuiet = subscribeQuiet((q) => (quiet = q));
    const sync = () => {
      const on = !warmed.current || (seen && inView);
      if (on !== last) {
        last = on;
        setActive(on);
      }
    };

    const tick = () => {
      const r = compute();
      target = r.k;
      cur += (target - cur) * 0.08;
      drift += (r.dr - drift) * 0.08;
      if (Math.abs(target - cur) < 0.0005) cur = target;
      state.current.k = cur;
      state.current.drift = drift;
      fade();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const move = (e: PointerEvent) => {
      state.current.mx += ((e.clientX / window.innerWidth) * 2 - 1 - state.current.mx) * 0.5;
      state.current.my += ((e.clientY / window.innerHeight) * 2 - 1 - state.current.my) * 0.5;
    };
    window.addEventListener("pointermove", move, { passive: true });

    // Piirretään vain, kun osuus on näkyvissä
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        sync();
      },
      { rootMargin: "20% 0px" },
    );
    io.observe(w);

    return () => {
      cancelAnimationFrame(raf);
      unQuiet();
      io.disconnect();
      ScrollTrigger.removeEventListener("refresh", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", move);
    };
  }, [enabled, ready, dim]);

  return (
    <div ref={wrap} className="relative">
      {enabled && ready && tier && (
        <div
          ref={layer}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-0"
          style={{ opacity: 0 }}
        >
          <div className={`absolute inset-0 transition-opacity duration-1000 ${shown ? "opacity-100" : "opacity-0"}`}>
            {sections > 0 && <CrystalWorld state={state} tier={tier} active={active} onReady={() => { warmed.current = true; gateDone.current?.(); setShown(true); }} sections={sections} home={home} />}
          </div>
          {/* Reunojen tummennus pitää tekstin luettavana kristallin päällä */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,5,6,0.12)_20%,rgba(5,5,6,0.6)_100%)]" />
        </div>
      )}
      <div ref={content} className="relative z-[1]">
        {children}
      </div>
    </div>
  );
}
