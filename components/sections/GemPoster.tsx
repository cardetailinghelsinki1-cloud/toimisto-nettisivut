"use client";

import { useEffect, useRef, useState } from "react";
import { currentTheme, themeTint } from "@/lib/season";

/**
 * Kevyt pyörivä timantti ennen WebGL-timanttia. Timantin pyörähdys on piirretty oikeasta 3D-mallista 30 ruuduksi
 * yhteen kuva-arkkiin. Timantissa on kahdeksan samanlaista fasettia, joten kahdeksasosakierros toistuu saumattomasti.
 * Ruutujen vaihto on pelkkää siirtoa (näytönohjain hoitaa), ja arkki piirretään canvasiin, jotta myöhemmin
 * ilmestyvä timantti ei siirrä sivun LCP-mittausta. Arkki haetaan vasta, kun sivu on muuten ladattu.
 */

const COLS = 6;
const ROWS = 5;
/** Kahdeksasosakierros nopeudella 0,32 rad/s */
const PERIOD_MS = (Math.PI / 4 / 0.32) * 1000;
/** Timantin rajaus 3D-näkymän laatikossa (osuus leveydestä ja korkeudesta) */
const BOX = { left: 27.8, top: 21.4, width: 44.4, height: 57.2 };

export default function GemPoster({
  small,
  still,
  hidden,
  onSpin,
}: {
  small: boolean;
  still: boolean;
  hidden: boolean;
  onSpin: (startedAt: number | null) => void;
}) {
  const [bmp, setBmp] = useState<ImageBitmap | HTMLImageElement | null>(null);
  const [live, setLive] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  const cols = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const start = () => {
      const img = new Image();
      img.src = `/media/timantti/timantti-${small ? "m" : "d"}.webp`;
      img
        .decode()
        .then(() => (typeof createImageBitmap === "function" ? createImageBitmap(img).catch(() => img) : img))
        .then((b) => !cancelled && setBmp(b))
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
  }, [small]);

  useEffect(() => {
    const c = canvas.current;
    if (!bmp || !c) return;
    c.width = bmp.width;
    c.height = bmp.height;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(bmp, 0, 0);
    // Kauden sävy samaan tapaan kuin 3D-timantin materiaalissa
    const tint = themeTint(currentTheme()).gem;
    if (tint.toLowerCase() !== "#ffffff") {
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(bmp, 0, 0);
    }
    if ("close" in bmp) bmp.close();

    const anims: Animation[] = [];
    if (!still && rows.current && cols.current) {
      // Rivit vaihtuvat viidesosakierroksen välein, sarakkeet niiden sisällä: yhteensä 30 ruutua kierroksessa
      anims.push(
        rows.current.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], {
          duration: PERIOD_MS,
          iterations: Infinity,
          easing: `steps(${ROWS}, end)`,
        }),
        cols.current.animate([{ transform: "translateX(0)" }, { transform: "translateX(-100%)" }], {
          duration: PERIOD_MS / ROWS,
          iterations: Infinity,
          easing: `steps(${COLS}, end)`,
        }),
      );
      onSpin(performance.now());
    }
    const raf = requestAnimationFrame(() => setLive(true));
    return () => {
      cancelAnimationFrame(raf);
      anims.forEach((a) => a.cancel());
      onSpin(null);
    };
  }, [bmp, still, onSpin]);

  return (
    <div aria-hidden className={`absolute inset-0 transition-opacity duration-700 ease-out ${live && !hidden ? "opacity-100" : "opacity-0"}`}>
      {/* Hehku timantin takana (sama liukuma kuin 3D-näkymän hehkutasossa) */}
      <div className="absolute inset-0 [background:radial-gradient(46%_46%_at_50%_50%,rgba(255,255,255,0.2),rgba(255,255,255,0.095)_25%,rgba(255,255,255,0.033)_50%,rgba(255,255,255,0.0055)_75%,transparent)]" />
      {bmp && (
        <div className="absolute overflow-hidden" style={{ left: `${BOX.left}%`, top: `${BOX.top}%`, width: `${BOX.width}%`, height: `${BOX.height}%` }}>
          <div ref={rows} className="absolute left-0 top-0 will-change-transform" style={{ width: `${COLS * 100}%`, height: `${ROWS * 100}%` }}>
            <div ref={cols} className="absolute inset-0 will-change-transform">
              <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
