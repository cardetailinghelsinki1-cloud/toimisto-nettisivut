"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { depthCam } from "@/lib/depth";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

type Item = { title: string; text: string };
type Props = { story: string[]; values: Item[]; reasons: Item[] };

type Stop = { key: string; chapter: string; node: ReactNode };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Meistä-sivun avaruusmatka: koko osio on yksi kolmiulotteinen tila. Tekstit leijuvat eri
 * syvyyksillä ja eri suunnissa, ja vieritys lennättää kameraa niiden luo ja ohi.
 * Kamera pysähtyy hetkeksi jokaisen kohdalle, jotta tekstin ehtii lukea.
 * Ilman JavaScriptiä tai vähennetyllä liikkeellä sisältö näkyy tavallisena listana.
 */
export default function SpaceJourney({ story, values, reasons }: Props) {
  const [on, setOn] = useState(false);
  const root = useRef<HTMLElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);

  const stops: Stop[] = [
    {
      key: "alku",
      chapter: "02 — Tarina",
      node: (
        <h2 id="tarina-otsikko" className="display text-[clamp(3.2rem,9vw,8.5rem)]">
          Miksi Northglass?
        </h2>
      ),
    },
    ...story.map((p, i) => ({
      key: `tarina-${i}`,
      chapter: `Tarinamme · ${String(i + 1).padStart(2, "0")} / ${String(story.length).padStart(2, "0")}`,
      node: (
        <p className={i === 0 ? "font-serif text-[clamp(1.9rem,3.8vw,3.6rem)] leading-[1.12]" : "text-[1.15rem] leading-relaxed text-fg/85 md:text-[1.45rem]"}>
          {p}
        </p>
      ),
    })),
    ...values.map((v, i) => ({
      key: `arvo-${i}`,
      chapter: `Arvomme · ${String(i + 1).padStart(2, "0")} / ${String(values.length).padStart(2, "0")}`,
      node: (
        <div>
          {i === 0 && <h3 className="sr-only">Arvomme</h3>}
          <h4 className="display text-[clamp(3rem,7vw,6.5rem)]">{v.title}</h4>
          <p className="mt-6 max-w-xl text-[1.1rem] leading-relaxed text-muted md:text-[1.3rem]">{v.text}</p>
        </div>
      ),
    })),
    ...reasons.map((r, i) => ({
      key: `syy-${i}`,
      chapter: `03 — Miksi valita meidät · ${String(i + 1).padStart(2, "0")} / ${String(reasons.length).padStart(2, "0")}`,
      node: (
        <div>
          {i === 0 && (
            <h2 id="miksi-otsikko" className="sr-only">
              Miksi valita meidät
            </h2>
          )}
          <h3 className="display text-[clamp(2.6rem,6vw,5.6rem)]">{r.title}</h3>
          <p className="mt-6 max-w-xl text-[1.1rem] leading-relaxed text-muted md:text-[1.3rem]">{r.text}</p>
        </div>
      ),
    })),
  ];
  const n = stops.length;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- liike päätetään vasta selaimessa
    if (!prefersReducedMotion()) setOn(true);
  }, []);

  useEffect(() => {
    if (!on || !root.current) return;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const GAP = small ? 1100 : 1500;
    // Pysähdyspaikat kiertävät spiraalina eri suuntiin; ensimmäinen on keskellä
    const pos = Array.from({ length: n }, (_, i) => {
      if (i === 0) return { x: 0, y: 0 };
      const a = i * 2.4;
      return { x: Math.cos(a) * (small ? 0.1 : 0.3), y: Math.sin(a) * (small ? 0.08 : 0.2) };
    });

    let target = 0;
    let cur = 0;
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => (target = self.progress),
    });

    const render = () => {
      cur += (target - cur) * 0.12;
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Jokaisella välillä kamera viipyy ensin pysähdyksessä ja lentää sitten seuraavaan
      const segs = n; // viimeisellä pysähdyksellä on oma viipymisjaksonsa
      const f = cur * segs;
      const i = Math.min(n - 1, Math.floor(f));
      const u = f - i;
      const fly = i >= n - 1 ? 0 : smooth(clamp((u - 0.35) / 0.65));
      const camZ = (i + fly) * GAP;
      const a = pos[i];
      const b = pos[Math.min(n - 1, i + 1)];
      const camX = (a.x + (b.x - a.x) * fly) * w;
      const camY = (a.y + (b.y - a.y) * fly) * h;
      depthCam.x = clamp(camX / (w * 0.5), -1, 1) * 0.6;
      depthCam.y = clamp(camY / (h * 0.5), -1, 1) * 0.6;

      items.current.forEach((el, k) => {
        if (!el) return;
        const dz = camZ - k * GAP; // < 0 edessä, > 0 ohitettu
        // Seuraava teksti häämöttää vain himmeänä, jotta se ei sekoitu luettavaan; ohitettu häipyy nopeasti
        const ahead = clamp((dz + 1.6 * GAP) / (1.6 * GAP));
        let op = dz < 0 ? ahead * ahead : clamp(1 - dz / 260);
        if (dz < -1.6 * GAP || dz > 260) op = 0;
        const blur = dz < 0 ? clamp(-dz / GAP) * 8 : clamp(dz / 260) * 6;
        el.style.opacity = op.toFixed(3);
        el.style.visibility = op <= 0.002 ? "hidden" : "visible";
        el.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none";
        el.style.transform = `translate(-50%, -50%) translate3d(${(pos[k].x * w - camX).toFixed(1)}px, ${(pos[k].y * h - camY).toFixed(1)}px, ${dz.toFixed(1)}px)`;
        el.style.pointerEvents = Math.abs(dz) < GAP * 0.3 ? "auto" : "none";
      });
    };
    gsap.ticker.add(render);
    render();
    return () => {
      gsap.ticker.remove(render);
      st.kill();
      depthCam.x = 0;
      depthCam.y = 0;
    };
  }, [on, n]);

  if (!on) {
    // Tavallinen lista: sama sisältö ilman avaruutta
    return (
      <section ref={root} aria-labelledby="tarina-otsikko" className="section-y">
        <div className="container-x grid gap-20">
          {stops.map((s) => (
            <div key={s.key} className="max-w-3xl">
              <p className="label mb-5">{s.chapter}</p>
              {s.node}
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={root} aria-labelledby="tarina-otsikko" className="relative" style={{ height: `${n * 95 + 100}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden [perspective:1000px]">
        {/* Keskikohdan hehku tekee tyhjiöstä syvän */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [background:radial-gradient(60%_50%_at_50%_50%,rgba(255,255,255,0.06),transparent_70%)]"
        />
        <div className="absolute inset-0 [transform-style:preserve-3d]">
          {stops.map((s, k) => (
            <div
              key={s.key}
              ref={(el) => {
                items.current[k] = el;
              }}
              className="absolute left-1/2 top-1/2 w-[min(46rem,86vw)] will-change-transform"
              style={{ opacity: 0, visibility: "hidden" }}
            >
              <p className="label mb-5">{s.chapter}</p>
              {s.node}
            </div>
          ))}
        </div>
        <p aria-hidden className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-dim">
          Vieritä syvemmälle
        </p>
      </div>
    </section>
  );
}
