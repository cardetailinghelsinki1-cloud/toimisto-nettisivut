"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { depthCam } from "@/lib/depth";
import { prefersReducedMotion } from "@/lib/motion";
import { DepthMode } from "@/components/depth/DepthTitle";

gsap.registerPlugin(ScrollTrigger);

type Star = { x: number; y: number; z: number; s: number; px?: number; py?: number };
type Nebula = { x: number; y: number; z: number; r: number; a: number };

const DEPTH = 1600;

/**
 * Avaruus sisällön takana: tähtipöly ja hehkuvat sumut ovat eri syvyyksillä, ja vieritys
 * liikuttaa kameraa eteen- tai taaksepäin. Alas vieritettäessä liikutaan syvemmälle,
 * ylös vieritettäessä peruutetaan. Osiot voivat lisäksi ohjata kameraa (lib/depth.ts).
 * Kenttä himmenee esiin, kun lapsielementit tulevat näkyviin, ja häipyy niiden lopussa.
 * `mobileOnly`: syvyys vain puhelimella ja tabletilla, koneella sivu pysyy ennallaan.
 * Sisällä olevat osio-otsikot (DepthTitle) nousevat syvyydestä.
 */
export default function DepthField({
  children,
  mobileOnly = false,
  extras = false,
  desktopCanvas = true,
  density = 1,
}: {
  children: ReactNode;
  mobileOnly?: boolean;
  /** Puhelimella myös otsikot (h2), kortit ([data-box]) ja korostetut laatikot ([data-depth]) nousevat syvyydestä */
  extras?: boolean;
  /** false: koneella ei piirretä tähtikenttää (esim. etusivun kristallimatka piirtää oman) */
  desktopCanvas?: boolean;
  /** Tähtien määrän kerroin koneella (esim. 2 = kaksi kertaa tiheämpi tähtipöly) */
  density?: number;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const el = wrap.current;
    if (!cv || !el) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduced = prefersReducedMotion();

    // Puhelin ja tabletti: sisältö nousee syvyydestä vierityksen tahdissa (kuten hintakortit)
    const mm = gsap.matchMedia();
    if (extras && !reduced) {
      mm.add("(max-width: 1023px)", () => {
        const els = Array.from(el.querySelectorAll<HTMLElement>("h2, [data-box], [data-depth]")).filter(
          (e) => !e.closest("[data-depth-title]") && !e.closest("[data-pkg]") && !(e.parentElement?.closest("[data-box], [data-depth]")),
        );
        els.forEach((e) => {
          const heading = e.tagName === "H2";
          // CSS-siirtymä ei saa kilpailla vierityksen kanssa (fromTo lukee arvot itse)
          gsap.set(e, { transition: "none" });
          gsap.fromTo(
            e,
            { z: heading ? -260 : -400, transformPerspective: 900, opacity: heading ? 0.3 : 0 },
            { z: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: e, start: "top 98%", end: "top 65%", scrub: 0.6 } },
          );
        });
      });
    }
    // Vain puhelin -tilassa koneella ei piirretä mitään
    if ((mobileOnly || !desktopCanvas) && window.matchMedia("(min-width: 1024px)").matches) return () => mm.revert();
    const small = window.matchMedia("(max-width: 767px)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
    const count = small ? 120 : Math.round(320 * density);

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const stars: Star[] = Array.from({ length: count }, () => ({
      x: rnd(-1.6, 1.6),
      y: rnd(-1.1, 1.1),
      z: rnd(1, DEPTH),
      s: rnd(0.4, 1.3),
    }));
    const nebulae: Nebula[] = Array.from({ length: small ? 3 : 5 }, (_, i) => ({
      x: (i % 2 ? 1 : -1) * rnd(0.3, 0.9),
      y: rnd(-0.6, 0.6),
      z: ((i + 0.5) / (small ? 3 : 5)) * DEPTH,
      r: rnd(0.5, 0.9),
      a: rnd(0.05, 0.09),
    }));

    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Näkyvyys: kenttä himmenee esiin osion alussa ja häipyy lopussa
    const fade = { v: 0 };
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      end: "bottom 60%",
      onUpdate: (self) => {
        const p = self.progress;
        const len = self.end - self.start;
        const inV = Math.min(1, (p * len) / (window.innerHeight * 0.6));
        const outV = Math.min(1, ((1 - p) * len) / (window.innerHeight * 0.6));
        fade.v = Math.max(0, Math.min(inV, outV));
      },
      onLeave: () => (fade.v = 0),
      onLeaveBack: () => (fade.v = 0),
    });

    let camZ = 0;
    let lastScroll = window.scrollY;
    let vel = 0;
    let shownOpacity = 0;
    let raf = 0;
    let running = false;
    let t0 = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - t0) / 1000);
      t0 = now;
      const sy = window.scrollY;
      const d = sy - lastScroll;
      lastScroll = sy;
      vel += (d - vel) * 0.18;

      // Vieritys = liike syvyydessä; pieni vakioajelehdinta pitää avaruuden elävänä
      camZ += d * 0.9 + (reduced ? 0 : 14 * dt) + depthCam.boost * 900 * dt;
      shownOpacity += (fade.v - shownOpacity) * 0.08;
      cv.style.opacity = shownOpacity.toFixed(3);

      ctx.clearRect(0, 0, w, h);
      if (shownOpacity > 0.01) {
        const cx = w / 2 - depthCam.x * w * 0.35;
        const cy = h / 2 - depthCam.y * h * 0.35;
        const f = Math.max(w, h) * 0.55;
        const speed = Math.min(1, Math.abs(vel) / 40 + depthCam.boost);

        // Sumut: suuria, himmeitä hehkuja, jotka kasvavat lähestyessään
        for (const n of nebulae) {
          const z = (((n.z - camZ * 0.5) % DEPTH) + DEPTH) % DEPTH || DEPTH;
          const k = f / (z + 200);
          const x = cx + n.x * k * 600;
          const y = cy + n.y * k * 600;
          const r = n.r * k * 900;
          const life = Math.min(1, z / 300) * Math.min(1, (DEPTH - z) / 400);
          if (r < 2 || life <= 0) continue;
          const g = ctx.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, `rgba(225,232,255,${n.a * life})`);
          g.addColorStop(1, "rgba(225,232,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }

        // Tähtipöly: lähellä isompi ja kirkkaampi, vauhdissa venyy viiruksi
        ctx.lineCap = "round";
        for (const s of stars) {
          const z = (((s.z - camZ) % DEPTH) + DEPTH) % DEPTH || DEPTH;
          const k = f / z;
          const x = cx + s.x * k * 400;
          const y = cy + s.y * k * 400;
          const a = Math.min(1, (DEPTH - z) / 500) * Math.min(1, z / 60);
          const size = Math.max(0.5, s.s * k * 1.4);
          if (x < -50 || x > w + 50 || y < -50 || y > h + 50 || a <= 0) {
            s.px = undefined;
            continue;
          }
          if (speed > 0.08 && s.px !== undefined && s.py !== undefined && Math.hypot(x - s.px, y - s.py) < 300) {
            ctx.strokeStyle = `rgba(244,244,242,${a * 0.75})`;
            ctx.lineWidth = size;
            ctx.beginPath();
            ctx.moveTo(s.px, s.py);
            ctx.lineTo(x, y);
            ctx.stroke();
          } else {
            ctx.fillStyle = `rgba(244,244,242,${a * 0.85})`;
            ctx.beginPath();
            ctx.arc(x, y, size / 2, 0, Math.PI * 2);
            ctx.fill();
          }
          s.px = x;
          s.py = y;
        }
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      t0 = performance.now();
      lastScroll = window.scrollY;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    // Piirretään vain, kun osio on näkyvissä ja välilehti aktiivinen
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop()), { rootMargin: "50% 0px" });
    io.observe(el);
    const onVis = () => (document.hidden ? stop() : el.getBoundingClientRect().bottom > 0 && start());
    document.addEventListener("visibilitychange", onVis);

    return () => {
      mm.revert();
      stop();
      io.disconnect();
      st.kill();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [mobileOnly, extras, desktopCanvas, density]);

  return (
    <div ref={wrap} data-depth-boxes={extras ? "" : undefined} className="relative [overflow-x:clip]">
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-0 opacity-0" />
      <DepthMode.Provider value={mobileOnly ? "mobile" : "all"}>
        <div className="relative z-[1]">{children}</div>
      </DepthMode.Provider>
    </div>
  );
}
