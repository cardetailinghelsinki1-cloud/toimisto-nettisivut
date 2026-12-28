"use client";

import { useEffect } from "react";
import { track } from "@vercel/analytics";

/** Lyhyt, siistitty painikkeen teksti tapahtuman tiedoksi */
const label = (a: HTMLAnchorElement) => (a.getAttribute("aria-label") || a.textContent || "").replace(/[→↗›»]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);

/**
 * Evästeetön tapahtumaseuranta (Vercel Web Analytics): lasketaan yhteydenottoon johtavat painallukset.
 * Yksi kuuntelija koko sivustolle, joten uudetkin painikkeet tulevat mukaan automaattisesti.
 * Tapahtumiin ei tallenneta henkilötietoja, vain painikkeen teksti ja sivu, jolla sitä painettiin.
 */
export default function ClickTracking() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const sivu = window.location.pathname;
      if (href.startsWith("tel:")) track("Puhelinnumeroa painettu", { sivu });
      else if (href.startsWith("mailto:")) track("Sähköpostia painettu", { sivu });
      else if (href.startsWith("/yhteystiedot") && sivu !== "/yhteystiedot") {
        const paketti = new URL(href, window.location.origin).searchParams.get("paketti");
        track("Yhteydenottopainike", { sivu, painike: label(a), ...(paketti ? { paketti } : {}) });
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
