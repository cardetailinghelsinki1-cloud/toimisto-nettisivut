/**
 * Yhteinen pohja alapalkin päällä tapahtuville vuodenaikaefekteille.
 * Piirtopinta lisätään alapalkin (.tabbar) sisään, joten kaikki palkilla oleva liikkuu palkin mukana
 * myös vierittäessä, kun puhelimen osoitepalkki piiloutuu tai tulee esiin.
 * Koordinaatit: x palkin vasemmasta ulkoreunasta, y palkin yläreunasta (negatiivinen = ylöspäin).
 */
export const UP = 70;
export const SIDE = 70;
export const DOWN = 40;

export type Stage = {
  host: HTMLElement;
  lc: CanvasRenderingContext2D;
  bw: number;
  bh: number;
  R: number;
  /** Tasainen osa: inset … bw - inset */
  inset: number;
  /** Palkin yläpinnan korkeus kohdassa x (0 tasaisella osalla, positiivinen pyöristetyillä päillä) */
  surf: (x: number) => number;
  /** Piste palkin ääriviivalla matkan u kohdalla, kun ajetaan vasemmalta oikealle (alkaa vasemman pään puolivälistä) */
  pt: (u: number) => { x: number; y: number };
  /** Ääriviivan pituus vasemman pään puolivälistä oikean pään puoliväliin */
  total: () => number;
  /** Ajoneuvon asento: etupää (ox, oy) ja kallistus, kun taka- ja etupyörä ovat ääriviivalla */
  pose: (u: number, rear: number, front: number) => { ox: number; oy: number; ang: number };
  /** Tyhjentää piirtopinnan; palauttaa false, jos palkkia ei ole näkyvissä */
  begin: () => boolean;
  dispose: () => void;
};

export function createStage(dpr: number): Stage | null {
  const host = document.querySelector<HTMLElement>(".tabbar");
  if (!host) return null;
  const layer = document.createElement("canvas");
  const lc = layer.getContext("2d");
  if (!lc) return null;
  layer.setAttribute("aria-hidden", "true");

  const st: Stage = {
    host,
    lc,
    bw: 0,
    bh: 0,
    R: 0,
    inset: 0,
    surf: (x) => {
      const { R, bw } = st;
      const dx = Math.min(x, bw - x);
      if (dx < 0) return NaN;
      return dx < R ? R - Math.sqrt(Math.max(0, R * R - (R - dx) ** 2)) : 0;
    },
    pt: (u) => {
      const { R, bw } = st;
      const L1 = (Math.PI * R) / 2;
      const Lf = Math.max(0, bw - 2 * R);
      if (u < L1) {
        const f = Math.PI + u / R;
        return { x: R + R * Math.cos(f), y: R + R * Math.sin(f) };
      }
      if (u < L1 + Lf) return { x: R + (u - L1), y: 0 };
      const f = 1.5 * Math.PI + (u - L1 - Lf) / R;
      return { x: bw - R + R * Math.cos(f), y: R + R * Math.sin(f) };
    },
    total: () => Math.PI * st.R + Math.max(0, st.bw - 2 * st.R),
    pose: (u, rear, front) => {
      const r = st.pt(u - rear);
      const f = st.pt(u - front);
      const ang = Math.atan2(f.y - r.y, f.x - r.x);
      return {
        ox: f.x + Math.cos(ang) * front,
        oy: f.y + Math.sin(ang) * front,
        ang,
      };
    },
    begin: () => {
      if (st.bw < 80) return false;
      lc.setTransform(dpr, 0, 0, dpr, 0, 0);
      lc.clearRect(0, 0, st.bw + SIDE * 2, UP + st.bh + DOWN);
      return true;
    },
    dispose: () => {
      ro.disconnect();
      layer.remove();
    },
  };

  const fit = () => {
    const nw = host.offsetWidth;
    const nh = host.offsetHeight;
    if (nw === st.bw && nh === st.bh) return;
    st.bw = nw;
    st.bh = nh;
    st.R = nh / 2;
    // Palkin pinta on enintään 0,6 px kaarevalla osalla = tasainen
    st.inset = st.R - Math.sqrt(Math.max(0, st.R * st.R - (st.R - 0.6) ** 2));
    // Palkilla on 1 px reunus: piirtopinnan origo asetetaan palkin ulkoreunan kohdalle
    Object.assign(layer.style, {
      position: "absolute",
      left: `${-SIDE - 1}px`,
      top: `${-UP - 1}px`,
      width: `${nw + SIDE * 2}px`,
      height: `${UP + nh + DOWN}px`,
      pointerEvents: "none",
      zIndex: "2",
    });
    layer.width = Math.round((nw + SIDE * 2) * dpr);
    layer.height = Math.round((UP + nh + DOWN) * dpr);
  };
  host.appendChild(layer);
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(host);
  return st;
}

/** Koko näytön piirtopinta hiukkasille (hiutaleet, pisarat, lehdet) */
export function fullCanvas(cv: HTMLCanvasElement, ctx: CanvasRenderingContext2D, dpr: number, onWidth?: (w: number, h: number) => void) {
  const s = { w: 0, h: 0 };
  const size = () => {
    const nw = window.innerWidth;
    s.h = window.innerHeight;
    cv.width = Math.round(nw * dpr);
    cv.height = Math.round(s.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Puhelimen osoitepalkin piiloutuminen muuttaa vain korkeutta: hiukkasia ei luoda uudelleen
    if (nw !== s.w) {
      s.w = nw;
      onWidth?.(s.w, s.h);
    }
  };
  size();
  window.addEventListener("resize", size);
  return { s, dispose: () => window.removeEventListener("resize", size) };
}

export const lin = (c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  return g;
};

/** Pyörä, jonka alareuna on maassa (y = 0); a = kiertokulma */
export function drawWheel(c: CanvasRenderingContext2D, x: number, r: number, a: number, rim = "#cfd3d9") {
  const y = -r;
  const t = c.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.1, x, y, r);
  t.addColorStop(0, "#3a3b40");
  t.addColorStop(1, "#0c0c0e");
  c.fillStyle = t;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#050506";
  const n = Math.max(8, Math.round(r * 2));
  for (let i = 0; i < n; i++) {
    const k = a + (i / n) * Math.PI * 2;
    c.save();
    c.translate(x + Math.cos(k) * r * 0.96, y + Math.sin(k) * r * 0.96);
    c.rotate(k);
    c.fillRect(-r * 0.1, -r * 0.12, r * 0.2, r * 0.24);
    c.restore();
  }
  c.fillStyle = rim;
  c.beginPath();
  c.arc(x, y, r * 0.55, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "#3b3e44";
  c.lineWidth = r * 0.12;
  c.beginPath();
  for (let i = 0; i < 3; i++) {
    const k = a + (i / 3) * Math.PI * 2;
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(k) * r * 0.5, y + Math.sin(k) * r * 0.5);
  }
  c.stroke();
}
