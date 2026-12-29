/**
 * Sivuston teema: vuodenaika (vaihtuu kolmen kuukauden välein) ja sen päälle mahdollinen juhlapäivä.
 * Päivä luetaan Suomen ajassa (Europe/Helsinki), joten teema vaihtuu keskiyöllä Suomen aikaa riippumatta
 * kävijän laitteen aikavyöhykkeestä.
 * Esikatselu: ?teema=talvi | kevat | kesa | syksy | joulu | juhannus | halloween | itsenaisyys | uusivuosi
 */
export type Base = "talvi" | "kevat" | "kesa" | "syksy";
export type Holiday = "juhannus" | "halloween" | "itsenaisyys" | "joulu" | "uusivuosi";
export type Theme = { base: Base; holiday: Holiday | null };

const BASES: Base[] = ["talvi", "kevat", "kesa", "syksy"];
const HOLIDAYS: Holiday[] = ["juhannus", "halloween", "itsenaisyys", "joulu", "uusivuosi"];
/** Minkä vuodenajan aikana juhlapäivä on (esikatselua varten) */
const HOLIDAY_BASE: Record<Holiday, Base> = {
  juhannus: "kesa",
  halloween: "syksy",
  itsenaisyys: "talvi",
  joulu: "talvi",
  uusivuosi: "talvi",
};

/** Päivämäärä Suomen ajassa */
export function helsinkiDate(at = new Date()) {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Helsinki",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(at);
  const get = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day") };
}

/** Vuodenaika kuukauden mukaan: talvi 12–2, kevät 3–5, kesä 6–8, syksy 9–11 */
export function baseFor(m: number): Base {
  if (m === 12 || m <= 2) return "talvi";
  if (m <= 5) return "kevat";
  if (m <= 8) return "kesa";
  return "syksy";
}

/** Juhlapäivä annetulle päivälle (kuukausi 1–12) */
export function holidayFor({ y, m, d }: { y: number; m: number; d: number }): Holiday | null {
  // Uusivuosi: vuoden viimeinen ja ensimmäinen päivä
  if ((m === 12 && d === 31) || (m === 1 && d === 1)) return "uusivuosi";
  // Joulu: 23.–25.12.
  if (m === 12 && d >= 23 && d <= 25) return "joulu";
  // Itsenäisyyspäivä: 6.12.
  if (m === 12 && d === 6) return "itsenaisyys";
  // Halloween: viikko, joka päättyy halloweeniin (25.–31.10.)
  if (m === 10 && d >= 25 && d <= 31) return "halloween";
  // Juhannus: juhannusaatto (perjantai 19.–25.6.) ja juhannuspäivä (lauantai 20.–26.6.)
  if (m === 6) {
    const wd = new Date(Date.UTC(y, 5, d)).getUTCDay();
    if ((wd === 5 && d >= 19 && d <= 25) || (wd === 6 && d >= 20 && d <= 26)) return "juhannus";
  }
  return null;
}

export function themeFor(date: { y: number; m: number; d: number }): Theme {
  return { base: baseFor(date.m), holiday: holidayFor(date) };
}

let cached: Theme | null = null;
/** Tämän sivulatauksen teema (luetaan kerran; palvelimella null) */
export function currentTheme(): Theme | null {
  if (cached) return cached;
  if (typeof window === "undefined") return null;
  const q = new URLSearchParams(window.location.search).get("teema");
  if (q && (BASES as string[]).includes(q)) cached = { base: q as Base, holiday: null };
  else if (q && (HOLIDAYS as string[]).includes(q)) cached = { base: HOLIDAY_BASE[q as Holiday], holiday: q as Holiday };
  else cached = themeFor(helsinkiDate());
  return cached;
}

/** Heron 3D-timantin sävy: juhlapäivän sävy ohittaa vuodenajan hienovaraisen sävyn */
const holidayTint: Record<Holiday, { gem: string; spark: string }> = {
  juhannus: { gem: "#fff0d4", spark: "#ffe6bf" },
  halloween: { gem: "#ffad5c", spark: "#ff9a3d" },
  itsenaisyys: { gem: "#a8c6ff", spark: "#d4e3ff" },
  joulu: { gem: "#ffffff", spark: "#ffffff" },
  uusivuosi: { gem: "#ffe4a8", spark: "#ffe09a" },
};
const baseTint: Record<Base, { gem: string; spark: string }> = {
  talvi: { gem: "#e8f0ff", spark: "#eef4ff" },
  kevat: { gem: "#eaf7e8", spark: "#e8fbe2" },
  kesa: { gem: "#fff3dc", spark: "#fff0d0" },
  syksy: { gem: "#ffe6d0", spark: "#ffd9b5" },
};
export function themeTint(t: Theme | null) {
  if (!t) return { gem: "#ffffff", spark: "#ffffff" };
  return t.holiday ? holidayTint[t.holiday] : baseTint[t.base];
}
