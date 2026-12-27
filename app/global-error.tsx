"use client";

/**
 * Viimeinen varasivu, jos koko sivupohja kaatuu. Ei käytä sivuston tyylejä (Next.js:n sääntö),
 * joten tyylit ovat suoraan elementeissä.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="fi">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#050506", color: "#f4f4f2", fontFamily: "Georgia, serif", textAlign: "center", padding: "2rem" }}>
        <title>Virhe | Northglass Digital</title>
        <div>
          <p style={{ fontFamily: "ui-monospace, monospace", fontSize: 12, letterSpacing: "0.25em", color: "#9a9a98", textTransform: "uppercase" }}>Northglass Digital</p>
          <h1 style={{ fontWeight: 400, fontSize: "clamp(2.4rem, 7vw, 4.5rem)", margin: "1rem 0" }}>Jokin meni kiertoradalta.</h1>
          <p style={{ fontFamily: "system-ui, sans-serif", color: "#a8a8a6", maxWidth: "32rem", margin: "0 auto 2rem", lineHeight: 1.6 }}>
            Sivun lataamisessa tapahtui virhe. Yritä uudelleen tai palaa etusivulle.
          </p>
          <button onClick={() => retry()} style={{ fontFamily: "system-ui, sans-serif", fontSize: 15, padding: "14px 28px", borderRadius: 999, border: 0, background: "#f4f4f2", color: "#050506", cursor: "pointer", marginRight: 10 }}>
            Yritä uudelleen
          </button>
          {/* Tavallinen linkki tarkoituksella: koko sivu ladataan uudelleen puhtaalta pöydältä */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" style={{ fontFamily: "system-ui, sans-serif", fontSize: 15, padding: "13px 27px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.25)", color: "#f4f4f2", textDecoration: "none", display: "inline-block" }}>
            Etusivulle
          </a>
        </div>
      </body>
    </html>
  );
}
