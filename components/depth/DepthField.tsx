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
  stars: drawStars = true,
}: {
  children: ReactNode;
  mobileOnly?: boolean;
  /** Puhelimella myös otsikot (h2), kortit ([data-box]) ja korostetut laatikot ([data-depth]) nousevat syvyydestä */
  extras?: boolean;
  /** false: koneella ei piirretä tähtikenttää (esim. etusivun kristallimatka piirtää oman) */
  desktopCanvas?: boolean;
  /** Tähtien määrän kerroin koneella (esim. 2 = kaksi kertaa tiheämpi tähtipöly) */
  density?: number;
  /** false: ei tähtipölyä eikä kulkijoita lainkaan (vain otsikoiden ja laatikoiden syvyys) */
  stars?: boolean;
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
    if (!drawStars || ((mobileOnly || !desktopCanvas) && window.matchMedia("(min-width: 1024px)").matches)) return () => mm.revert();
    const small = window.matchMedia("(max-width: 767px)").matches;
    // Puhelimella 1x: pienet tähdet näyttävät samalta, ja näytönohjain jää heron 3D-timantille
    const dpr = small ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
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

    // ---------- Avaruuden kulkijat: tähdenlennot, leijuvat timantit, satelliitit ja sukkulat ----------
    type Flyer = { kind: "meteor" | "gem" | "sat" | "shuttle"; x: number; y: number; vx: number; vy: number; s: number; rot: number; vr: number; life: number; depth: number };
    const flyers: Flyer[] = [];
    const timers = { meteor: rnd(0.6, 1.8), gem: 0, sat: rnd(2, 5), shuttle: rnd(0.8, 2.5) };
    const maxGems = small ? 2 : 5;

    const spawn = (kind: Flyer["kind"]) => {
      const fromLeft = Math.random() < 0.5;
      if (kind === "meteor") {
        // Nopea viiru ylhäältä vinosti alas
        const sp = rnd(700, 1200), ang = rnd(0.35, 0.7) * (fromLeft ? 1 : -1);
        flyers.push({ kind, x: rnd(w * 0.1, w * 0.9), y: rnd(-40, h * 0.35), vx: Math.sin(ang) * sp, vy: Math.cos(ang) * sp * 0.55, s: rnd(0.7, 1.3), rot: 0, vr: 0, life: 0, depth: 1 });
      } else {
        const depth = kind === "gem" ? rnd(0.3, 1) : rnd(0.45, 1);
        const sp = kind === "gem" ? rnd(12, 40) : kind === "sat" ? rnd(18, 34) : rnd(55, 95);
        flyers.push({
          kind,
          x: fromLeft ? -80 : w + 80,
          y: rnd(h * 0.08, h * 0.92),
          vx: (fromLeft ? 1 : -1) * sp * depth,
          vy: rnd(-12, 12) * depth,
          s: (kind === "gem" ? rnd(5, 13) : kind === "sat" ? rnd(0.7, 1.1)   : rnd(1, 1.5)) * depth * (small ? 0.75 : 1),
          rot: rnd(0, Math.PI * 2),
          vr: kind === "gem" ? rnd(-0.6, 0.6) : kind === "sat" ? rnd(-0.25, 0.25) : 0,
          life: 0,
          depth,
        });
      }
    };
    // Muutama timantti on avaruudessa heti alussa
    for (let i = 0; i < maxGems; i++) {
      spawn("gem");
      const g = flyers[flyers.length - 1];
      g.x = rnd(0, w || window.innerWidth);
    }

    const drawGem = (f: Flyer, a: number) => {
      const r = f.s;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      const flash = 0.5 + 0.5 * Math.sin(f.life * 2 + f.depth * 9);
      const g = ctx.createLinearGradient(-r, -r * 1.4, r, r * 1.4);
      g.addColorStop(0, `rgba(255,255,255,${0.55 * a})`);
      g.addColorStop(0.5, `rgba(255,255,255,${(0.08 + flash * 0.25) * a})`);
      g.addColorStop(1, `rgba(255,255,255,${0.15 * a})`);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.4);
      ctx.lineTo(r, 0);
      ctx.lineTo(0, r * 1.4);
      ctx.lineTo(-r, 0);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${0.7 * a})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.moveTo(0, -r * 1.4);
      ctx.lineTo(0, r * 1.4);
      ctx.strokeStyle = `rgba(255,255,255,${0.25 * a})`;
      ctx.stroke();
      ctx.restore();
    };

    const drawSat = (f: Flyer, a: number) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.scale(f.s, f.s);
      ctx.fillStyle = `rgba(230,232,240,${0.85 * a})`;
      ctx.fillRect(-4, -4, 8, 8);
      ctx.strokeStyle = `rgba(255,255,255,${0.55 * a})`;
      ctx.lineWidth = 0.7;
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sx * 4, 0);
        ctx.lineTo(sx * 7, 0);
        ctx.stroke();
        ctx.fillStyle = `rgba(150,165,200,${0.55 * a})`;
        ctx.fillRect(sx > 0 ? 7 : -23, -4.5, 16, 9);
        ctx.strokeRect(sx > 0 ? 7 : -23, -4.5, 16, 9);
        for (let i = 1; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo((sx > 0 ? 7 : -23) + i * 4, -4.5);
          ctx.lineTo((sx > 0 ? 7 : -23) + i * 4, 4.5);
          ctx.stroke();
        }
      }
      // Vilkkuva merkkivalo
      if (Math.sin(f.life * 4) > 0.7) {
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.beginPath();
        ctx.arc(0, -6, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawShuttle = (f: Flyer, a: number) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      const dir = f.vx >= 0 ? 1 : -1;
      ctx.scale(f.s * dir, f.s);
      ctx.rotate(Math.atan2(f.vy, Math.abs(f.vx)) * dir);
      // Moottorin hehku
      const flick = 0.75 + Math.random() * 0.25;
      const g = ctx.createRadialGradient(-22, 0, 0, -22, 0, 16 * flick);
      g.addColorStop(0, `rgba(255,255,255,${0.9 * a})`);
      g.addColorStop(0.35, `rgba(190,210,255,${0.45 * a})`);
      g.addColorStop(1, "rgba(190,210,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(-40, -16, 30, 32);
      // Runko, siipi ja pyrstö
      ctx.fillStyle = `rgba(236,238,244,${0.92 * a})`;
      ctx.strokeStyle = `rgba(255,255,255,${0.6 * a})`;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(28, 1);
      ctx.quadraticCurveTo(24, -4.5, 14, -4.5);
      ctx.lineTo(-15, -4.5);
      ctx.lineTo(-19, -2.5);
      ctx.lineTo(-19, 2.5);
      ctx.lineTo(-15, 4.5);
      ctx.lineTo(14, 4.5);
      ctx.quadraticCurveTo(24, 4.5, 28, 1);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, 4);
      ctx.lineTo(-11, 13);
      ctx.lineTo(-16, 13);
      ctx.lineTo(-14, 4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-9, -4.5);
      ctx.lineTo(-15, -14);
      ctx.lineTo(-18.5, -14);
      ctx.lineTo(-17, -4.5);
      ctx.closePath();
      ctx.fill();
      // Ohjaamon ikkunat
      ctx.fillStyle = `rgba(20,22,30,${0.9 * a})`;
      ctx.fillRect(17, -3, 2.4, 1.6);
      ctx.fillRect(20.5, -2.6, 2, 1.4);
      ctx.restore();
    };

    const drawMeteor = (f: Flyer, a: number) => {
      const len = 160 * f.s;
      const n = Math.hypot(f.vx, f.vy) || 1;
      const tx = f.x - (f.vx / n) * len, ty = f.y - (f.vy / n) * len;
      const g = ctx.createLinearGradient(f.x, f.y, tx, ty);
      g.addColorStop(0, `rgba(255,255,255,${0.95 * a})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.4 * f.s;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 1.4 * f.s, 0, Math.PI * 2);
      ctx.fill();
    };

    /** Liikuttaa ja piirtää kulkijat. Vieritys siirtää niitä pystysuunnassa syvyyden mukaan (parallaksi). */
    const drawFlyers = (dt: number, scrollD: number) => {
      timers.meteor -= dt;
      timers.sat -= dt;
      timers.shuttle -= dt;
      if (timers.meteor <= 0) {
        spawn("meteor");
        timers.meteor = rnd(1.2, 3);
      }
      if (timers.sat <= 0) {
        if (!flyers.some((f) => f.kind === "sat")) spawn("sat");
        timers.sat = rnd(6, 11);
      }
      if (timers.shuttle <= 0) {
        if (!flyers.some((f) => f.kind === "shuttle")) spawn("shuttle");
        timers.shuttle = rnd(7, 13);
      }
      if (flyers.filter((f) => f.kind === "gem").length < maxGems) spawn("gem");

      for (let i = flyers.length - 1; i >= 0; i--) {
        const f = flyers[i];
        f.life += dt;
        // Vieritys: kaukaiset liikkuvat vähän, lähellä olevat enemmän; nopea vieritys kiihdyttää sukkulaa
        const boost = f.kind === "shuttle" ? 1 + Math.min(3, Math.abs(scrollD) / 12) : 1;
        f.x += f.vx * dt * boost;
        f.y += f.vy * dt - (f.kind === "meteor" ? 0 : scrollD * 0.35 * f.depth);
        f.rot += f.vr * dt;
        const off = f.x < -160 || f.x > w + 160 || f.y < -200 || f.y > h + 200;
        if (off || (f.kind === "meteor" && f.life > 1.6)) {
          flyers.splice(i, 1);
          continue;
        }
        const a = f.kind === "meteor" ? Math.min(1, f.life * 6) * Math.max(0, 1 - f.life / 1.6) : Math.min(1, f.life / 1.2) * (0.35 + 0.65 * f.depth);
        if (f.kind === "meteor") drawMeteor(f, a);
        else if (f.kind === "gem") drawGem(f, a);
        else if (f.kind === "sat") drawSat(f, a);
        else drawShuttle(f, a);
      }
    };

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
      camZ += d * 0.6 + (reduced ? 0 : 14 * dt) + depthCam.boost * 900 * dt;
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
          // Viiruksi vasta todella nopeassa vierityksessä; muuten tähti liikkuu pisteenä
          const moved = s.px !== undefined && s.py !== undefined ? Math.hypot(x - s.px, y - s.py) : 0;
          if (speed > 0.55 && moved > 9 && moved < 300 && s.px !== undefined && s.py !== undefined) {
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

        if (!reduced) drawFlyers(dt, d);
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
  }, [mobileOnly, extras, desktopCanvas, density, drawStars]);

  return (
    <div ref={wrap} data-depth-boxes={extras ? "" : undefined} className="relative [overflow-x:clip]">
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-0 opacity-0" />
      <DepthMode.Provider value={mobileOnly ? "mobile" : "all"}>
        <div className="relative z-[1]">{children}</div>
      </DepthMode.Provider>
    </div>
  );
}
