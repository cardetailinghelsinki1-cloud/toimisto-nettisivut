import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "./site";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

/**
 * Yhteinen Open Graph -jakokuva kaikille sivuille: musta pohja,
 * hento valokeila, serif-otsikko ja tunnusmerkki. Luodaan buildissa.
 */
export async function renderOg({ label, title }: { label: string; title: string }) {
  const [serif, mono] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/InstrumentSerif-Regular.ttf")),
    readFile(join(process.cwd(), "assets/fonts/JetBrainsMono-Regular.ttf")),
  ]);
  const host = site.url.replace(/^https?:\/\//, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "radial-gradient(120% 90% at 85% 0%, #2a2a2e 0%, #0b0b0d 45%, #050506 100%)",
          color: "#f4f4f2",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: "Mono", fontSize: 20, letterSpacing: 5, color: "#a3a3a8" }}>
          <span>{label.toUpperCase()}</span>
          <span style={{ width: 56, height: 1, background: "#3a3a3e" }} />
          <span>{site.contact.area.split(" · ")[0].toUpperCase()}</span>
        </div>
        <div style={{ display: "flex", fontFamily: "Serif", fontSize: title.length > 26 ? 104 : 128, lineHeight: 1.02, letterSpacing: -2, maxWidth: 1000 }}>
          {title}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid #2a2a2e", paddingTop: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <svg width="44" height="44" viewBox="0 0 32 32" fill="none">
              <path d="M16 2 27 16 16 30 5 16 16 2Z" stroke="#f4f4f2" strokeWidth="1.2" />
              <path d="M16 2 27 16H16V2Z" fill="#f4f4f2" fillOpacity="0.85" />
              <path d="M16 16 5 16 16 30V16Z" fill="#f4f4f2" fillOpacity="0.25" />
            </svg>
            <span style={{ fontFamily: "Serif", fontSize: 40 }}>Northglass</span>
            <span style={{ fontFamily: "Mono", fontSize: 15, letterSpacing: 6, color: "#a3a3a8" }}>DIGITAL</span>
          </div>
          <span style={{ fontFamily: "Mono", fontSize: 18, letterSpacing: 2, color: "#a3a3a8" }}>{host}</span>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Serif", data: serif, style: "normal", weight: 400 },
        { name: "Mono", data: mono, style: "normal", weight: 400 },
      ],
    },
  );
}
