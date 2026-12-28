"use client";

import { diagOff } from "@/lib/diag";
import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { depthCam } from "@/lib/depth";
import { prefersReducedMotion } from "@/lib/motion";
import { DepthMode } from "@/components/depth/DepthTitle";
import { loadGate } from "@/lib/loadGate";
import { subscribeQuiet } from "@/lib/quietBg";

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
    if (diagOff("depth")) return;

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
    // Tähdet ja sumut ovat pehmeitä: korkeampi tarkkuus ei näy, mutta hidastaa vieritystä
    const dpr = small ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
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
    let wake = () => {};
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
        // Tausta tulee näkyviin: piirtäminen käyntiin (lepää, kun se ei näy)
        if (fade.v > 0) wake();
      },
      onLeave: () => (fade.v = 0),
      onLeaveBack: () => (fade.v = 0),
    });

    // ---------- Avaruuden kulkijat: tähdenlennot, leijuvat timantit ja satelliitit ----------
    type Flyer = {
      kind: "meteor" | "gem" | "sat";
      x: number; y: number; vx: number; vy: number; s: number; rot: number; vr: number; life: number; depth: number;
      /** Kaartuva rata: suunta kääntyy (rad/s), ja kääntyminen aaltoilee ajan mukaan */
      turn: number; ph: number; wob: number; wf: number;
      /** Tähdenlennon pyrstö kulkee radan omia jälkiä pitkin */
      tr?: { x: number; y: number }[];
    };
    const flyers: Flyer[] = [];
    const timers = { meteor: rnd(0.6, 1.8), gem: 0, sat: rnd(2, 5) };
    const maxGems = small ? 2 : 5;

    const spawn = (kind: Flyer["kind"]) => {
      const fromLeft = Math.random() < 0.5;
      if (kind === "meteor") {
        // Nopea viiru ylhäältä vinosti alas
        const sp = rnd(700, 1200), ang = rnd(0.35, 0.7) * (fromLeft ? 1 : -1);
        flyers.push({
          kind, x: rnd(w * 0.1, w * 0.9), y: rnd(-40, h * 0.35), vx: Math.sin(ang) * sp, vy: Math.cos(ang) * sp * 0.55,
          s: rnd(0.7, 1.3), rot: 0, vr: 0, life: 0, depth: 1,
          // Tähdenlento kaartuu kevyesti kuin painovoiman vetämänä
          turn: rnd(0.25, 0.6) * (Math.random() < 0.5 ? 1 : -1), ph: 0, wob: 0, wf: 0, tr: [],
        });
      } else {
        const depth = kind === "gem" ? rnd(0.3, 1) : rnd(0.45, 1);
        const sp = kind === "gem" ? rnd(12, 40) : rnd(18, 34);
        flyers.push({
          kind,
          x: fromLeft ? -80 : w + 80,
          y: rnd(h * 0.08, h * 0.92),
          vx: (fromLeft ? 1 : -1) * sp * depth,
          vy: rnd(-12, 12) * depth,
          s: (kind === "gem" ? rnd(5, 13) : rnd(0.7, 1.1)) * depth * (small ? 0.75 : 1),
          rot: rnd(0, Math.PI * 2),
          vr: kind === "gem" ? rnd(-0.6, 0.6) : rnd(-0.25, 0.25),
          life: 0,
          depth,
          // Loivat S-kaaret ja aaltoilu: timantit ajelehtivat, satelliitti kaartaa laajemmin
          turn: kind === "gem" ? rnd(0.08, 0.22) : rnd(0.05, 0.12),
          ph: rnd(0, Math.PI * 2),
          wob: kind === "gem" ? rnd(6, 16) : rnd(3, 8),
          wf: rnd(0.4, 1.1),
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

    const drawMeteor = (f: Flyer, a: number) => {
      // Pyrstö piirretään radan omia jälkiä pitkin, joten se kaartuu radan mukana
      const pts = f.tr ?? [];
      ctx.lineCap = "round";
      for (let k = pts.length - 1; k > 0; k--) {
        const t = k / pts.length; // 1 = pää
        ctx.strokeStyle = `rgba(255,255,255,${0.9 * a * t * t})`;
        ctx.lineWidth = 1.5 * f.s * t;
        ctx.beginPath();
        ctx.moveTo(pts[k].x, pts[k].y);
        ctx.lineTo(pts[k - 1].x, pts[k - 1].y);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 1.4 * f.s, 0, Math.PI * 2);
      ctx.fill();
    };

    /** Liikuttaa ja piirtää kulkijat. Vieritys siirtää niitä pystysuunnassa syvyyden mukaan (parallaksi). */
    const drawFlyers = (dt: number, scrollD: number) => {
      timers.meteor -= dt;
      timers.sat -= dt;
      if (timers.meteor <= 0) {
        spawn("meteor");
        timers.meteor = rnd(1.2, 3);
      }
      if (timers.sat <= 0) {
        if (!flyers.some((f) => f.kind === "sat")) spawn("sat");
        timers.sat = rnd(6, 11);
      }
      if (flyers.filter((f) => f.kind === "gem").length < maxGems) spawn("gem");

      for (let i = flyers.length - 1; i >= 0; i--) {
        const f = flyers[i];
        f.life += dt;
        // Kaartuva rata: nopeusvektori kääntyy, ja ajelehtijoilla kääntösuunta vaihtelee (S-kaari)
        const tr = f.kind === "meteor" ? f.turn : f.turn * Math.sin(f.life * 0.35 + f.ph);
        const c = Math.cos(tr * dt), sn = Math.sin(tr * dt);
        const nvx = f.vx * c - f.vy * sn;
        f.vy = f.vx * sn + f.vy * c;
        f.vx = nvx;
        // Vieritys: kaukaiset liikkuvat vähän, lähellä olevat enemmän (parallaksi)
        f.x += f.vx * dt;
        f.y += f.vy * dt + Math.cos(f.life * f.wf + f.ph) * f.wob * dt - (f.kind === "meteor" ? 0 : scrollD * 0.35 * f.depth);
        if (f.tr) {
          f.tr.push({ x: f.x, y: f.y });
          if (f.tr.length > 16) f.tr.shift();
        }
        f.rot += f.vr * dt;
        const off = f.x < -160 || f.x > w + 160 || f.y < -200 || f.y > h + 200 || f.life > 90;
        if (off || (f.kind === "meteor" && f.life > 1.6)) {
          flyers.splice(i, 1);
          continue;
        }
        const a = f.kind === "meteor" ? Math.min(1, f.life * 6) * Math.max(0, 1 - f.life / 1.6) : Math.min(1, f.life / 1.2) * (0.35 + 0.65 * f.depth);
        if (f.kind === "meteor") drawMeteor(f, a);
        else if (f.kind === "gem") drawGem(f, a);
        else drawSat(f, a);
      }
    };

    let camZ = 0;
    let lastScroll = window.scrollY;
    let vel = 0;
    let shownOpacity = 0;
    let raf = 0;
    let running = false;
    let quiet = false;
    let quietK = 1;
    let t0 = performance.now();
    // Latausruutu odottaa, että avaruustausta on piirtänyt ensimmäiset ruutunsa (kulkijat, sumut ja tähdet valmiina)
    const gateDone = loadGate.expect();
    const gateSafety = window.setTimeout(gateDone, 5000);
    // Puhelimella ei esivalmistella näkymättömiä ruutuja: piirto alkaa vasta, kun tausta tulee esiin
    let warmFrames = small ? 30 : 0;
    if (small) gateDone();
    // Kun tausta ei näy, kerros piilotetaan kokonaan, jottei selain kokoa sitä joka ruudussa (heron 3D sujuvammaksi)
    let hidden = false;
    const setHidden = (v: boolean) => {
      if (v === hidden) return;
      hidden = v;
      cv.style.visibility = v ? "hidden" : "visible";
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - t0) / 1000);
      t0 = now;
      // Pehmennykset on mitoitettu 60 ruutuun sekunnissa; harvemmin piirrettäessä askel kasvaa vastaavasti
      const fr = Math.min(3, Math.max(1, dt * 60));
      const ease = (a: number) => 1 - Math.pow(1 - a, fr);
      const sy = window.scrollY;
      const d = sy - lastScroll;
      lastScroll = sy;
      vel += (d - vel) * ease(0.18);

      // Vieritys = liike syvyydessä; pieni vakioajelehdinta pitää avaruuden elävänä
      camZ += d * 0.6 + (reduced ? 0 : 14 * dt) + depthCam.boost * 900 * dt;
      shownOpacity += ((quiet ? fade.v * 0.45 : fade.v) - shownOpacity) * ease(0.08);
      quietK += ((quiet ? 0 : 1) - quietK) * ease(0.12);
      // Lepotila: tausta ei näy eikä ole tulossa näkyviin
      if (warmFrames >= 30 && fade.v === 0 && shownOpacity < 0.004) {
        shownOpacity = 0;
        cv.style.opacity = "0";
        ctx.clearRect(0, 0, w, h);
        setHidden(true);
        running = false;
        return;
      }
      setHidden(false);
      cv.style.opacity = shownOpacity.toFixed(3);
      // Hiljainen kohta: kun kulkijat ovat häipyneet, viimeinen ruutu jää paikalleen eikä uusia piirretä
      const freeze = quiet && quietK < 0.02 && Math.abs(shownOpacity - fade.v * 0.45) < 0.01 && warmFrames >= 30;

      ctx.clearRect(0, 0, w, h);
      // Ensimmäiset ruudut piirretään aina, jotta kaikki on valmiina jo latausruudun aikana
      if (shownOpacity > 0.01 || warmFrames < 30) {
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

        if (!reduced) {
          ctx.globalAlpha = quietK;
          drawFlyers(dt, d);
          ctx.globalAlpha = 1;
        }
      }
      if (++warmFrames === 30) gateDone();
      if (freeze) {
        running = false;
        return;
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

    // Hiljaiset osiot ([data-quiet-bg]): kulkijat häipyvät, tähdet himmenevät ja jäävät paikalleen, piirtäminen pysähtyy
    let inView = false;
    wake = () => {
      if (inView && !document.hidden) start();
    };
    const unQuiet = subscribeQuiet((q) => {
      quiet = q;
      if (!q && inView && !document.hidden) start();
    });

    // Piirretään vain, kun osio on näkyvissä ja välilehti aktiivinen
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        if (e.isIntersecting && !document.hidden) start();
        else {
          stop();
          gateDone(); // ei näkyvissä latauksen aikana, ei tarvitse odottaa
        }
      },
      { rootMargin: "50% 0px" },
    );
    io.observe(el);
    const onVis = () => (document.hidden ? stop() : el.getBoundingClientRect().bottom > 0 && start());
    document.addEventListener("visibilitychange", onVis);

    return () => {
      mm.revert();
      stop();
      gateDone();
      clearTimeout(gateSafety);
      io.disconnect();
      unQuiet();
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
