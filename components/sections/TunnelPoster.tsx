"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Pyörivä tunnelikuva ennen WebGL-tunnelia. Jokainen paneelirengas on piirretty oikeasta 3D-tunnelista omaksi
 * läpinäkyväksi kuvakseen, ja renkaat pyörivät vuorotellen eri suuntiin samalla nopeudella kuin 3D:ssä. Liikkeen
 * hoitaa näytönohjain (pelkkä kierto), joten puhelimen prosessori ei kuormitu. Kuvat haetaan vasta, kun sivu on
 * muuten ladattu, ettei niiden lataus hidasta otsikon piirtoa. Siihen asti näkyy tavallinen tunnelikuva.
 * Kuvat piirretään canvas-elementteihin: selain ei laske canvasta sivun suurimmaksi sisällöksi (LCP), joten
 * myöhemmin ilmestyvä tunneli ei siirrä otsikon mittausta.
 */

/** Kuvien mitat: neliön sivu, tunnelikuvan rajaus (pw × ph) ja renkaiden rajaukset neliön sisällä [x0, y0, x1, y1] */
const SETS = {
  low: {
    side: 1480,
    pw: 750,
    ph: 1266,
    rings: [
      [0, 0, 1480, 1480],
      [176, 176, 1304, 1304],
      [402, 402, 1078, 1078],
      [499, 499, 981, 981],
      [553, 553, 927, 927],
      [587, 587, 893, 893],
    ],
  },
  // Heikko tietokone: 3D:n kevyt taso (6 rengasta, 4 paneelia) koneen kuvilla
  mid: {
    side: 2200,
    pw: 2000,
    ph: 900,
    rings: [
      [0, 0, 2200, 2200],
      [699, 699, 1501, 1501],
      [860, 860, 1340, 1340],
      [929, 929, 1271, 1271],
      [967, 967, 1233, 1233],
      [991, 991, 1209, 1209],
    ],
  },
  high: {
    side: 2200,
    pw: 2000,
    ph: 900,
    rings: [
      [24, 24, 2176, 2170],
      [715, 716, 1485, 1485],
      [865, 866, 1335, 1334],
      [931, 932, 1269, 1269],
      [968, 968, 1232, 1232],
      [992, 992, 1208, 1208],
      [1009, 1009, 1191, 1191],
      [1021, 1021, 1179, 1179],
      [1030, 1030, 1170, 1170],
    ],
  },
} as const;
export type PosterSet = keyof typeof SETS;

/** Sama kulmanopeus kuin 3D-tunnelin renkailla (0,045 rad/s) */
export const RING_SPEED = 0.045;
const PERIOD_MS = ((Math.PI * 2) / RING_SPEED) * 1000;

/** onSpin kertoo pyörityksen aloitushetken (performance.now), jotta 3D-tunneli voi jatkaa samoista asennoista; null = ei pyöri */
/** variant valitaan samoin perustein kuin 3D-tunnelin taso, jotta renkaat ovat täsmälleen samat */
export default function TunnelPoster({ variant, hidden, onSpin }: { variant: PosterSet | null; hidden: boolean; onSpin: (startedAt: number | null) => void }) {
  const [set, setSet] = useState<PosterSet | null>(null);
  const [live, setLive] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLImageElement | ImageBitmap)[]>([]);

  // Kuvat haetaan, kun sivu on ladattu ja selain on vapaa, ja näytetään vasta kun kaikki on purettu
  useEffect(() => {
    if (!variant) return;
    let cancelled = false;
    const start = () => {
      const name = variant;
      const files = ["pohja", ...SETS[name].rings.map((_, i) => String(i))].map((k) => `/media/tunneli/${name}-${k}.webp`);
      const list = files.map((src) => {
        const img = new Image();
        img.src = src;
        return img;
      });
      // Bittikartaksi purku tapahtuu taustasäikeessä; vanhemmissa selaimissa käytetään kuvaa sellaisenaan
      Promise.all(list.map((img) => img.decode().then(() => (typeof createImageBitmap === "function" ? createImageBitmap(img).catch(() => img) : img))))
        .then((ready) => {
          if (cancelled) return;
          imgs.current = ready;
          setSet(name);
        })
        .catch(() => {});
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const go = () => (w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 300));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", go);
    };
  }, [variant]);

  // Renkaiden pyöritys alkaa yhtä aikaa; aloitushetki talteen, jotta 3D-tunneli jatkaa samoista asennoista
  useEffect(() => {
    const el = host.current;
    if (!set || !el) return;
    // Kuvat canvasiin: [0] = tausta, [1..] = renkaat
    el.querySelectorAll<HTMLCanvasElement>("canvas[data-img]").forEach((c) => {
      const img = imgs.current[Number(c.dataset.img)];
      if (!img) return;
      c.width = img.width;
      c.height = img.height;
      // Bittikartta siirretään canvasiin kopioimatta
      const br = img instanceof ImageBitmap ? c.getContext("bitmaprenderer") : null;
      if (br && img instanceof ImageBitmap) br.transferFromImageBitmap(img);
      else c.getContext("2d")?.drawImage(img, 0, 0);
    });
    imgs.current = [];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const anims: Animation[] = [];
    if (!reduced) {
      el.querySelectorAll<HTMLElement>("[data-ring]").forEach((r) => {
        const i = Number(r.dataset.ring);
        // three.js: positiivinen kierto on vastapäivään, CSS:ssä myötäpäivään
        const dir = i % 2 === 0 ? -1 : 1;
        anims.push(r.animate([{ transform: "rotate(0deg)" }, { transform: `rotate(${dir * 360}deg)` }], { duration: PERIOD_MS, iterations: Infinity }));
      });
      onSpin(performance.now());
    }
    const raf = requestAnimationFrame(() => setLive(true));
    return () => {
      cancelAnimationFrame(raf);
      anims.forEach((a) => a.cancel());
      onSpin(null);
    };
  }, [set, onSpin]);

  if (!set) return null;
  const s = SETS[set];
  // Mittayksikkö: tunnelikuva täyttää heron korkeuden kuten tavallinen tunnelikuva (cqh = säiliön korkeus)
  const u = (n: number) => `calc(${n} * 100cqh / ${s.ph})`;
  return (
    <div
      ref={host}
      aria-hidden
      className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ${live && !hidden ? "opacity-100" : "opacity-0"}`}
      style={{ containerType: "size" }}
    >
      <div className="absolute inset-0 bg-[#050506]" />
      <canvas data-img={0} className="absolute left-1/2 top-0 h-full -translate-x-1/2" style={{ width: u(s.pw) }} />
      {/* Kaukaisin rengas alimmaksi, lähin päällimmäiseksi */}
      {s.rings
        .map((b, i) => ({ b, i }))
        .reverse()
        .map(({ b, i }) => (
          <div
            key={i}
            data-ring={i}
            className="absolute left-1/2 top-1/2 will-change-transform"
            style={{
              width: u(s.side),
              height: u(s.side),
              marginLeft: `calc(${u(s.side)} / -2)`,
              marginTop: `calc(${u(s.side)} / -2)`,
            }}
          >
            <canvas data-img={i + 1} className="absolute" style={{ left: u(b[0]), top: u(b[1]), width: u(b[2] - b[0]), height: u(b[3] - b[1]) }} />
          </div>
        ))}
    </div>
  );
}
