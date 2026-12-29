/**
 * Juhlapäivien teemat. Päivä luetaan Suomen ajassa (Europe/Helsinki), joten teema vaihtuu keskiyöllä
 * Suomen aikaa riippumatta kävijän laitteen aikavyöhykkeestä.
 * Esikatselu: lisää osoitteeseen ?teema=joulu (tai juhannus, halloween, itsenaisyys, uusivuosi).
 */
export type Season = "juhannus" | "halloween" | "itsenaisyys" | "joulu" | "uusivuosi";
const SEASONS: Season[] = ["juhannus", "halloween", "itsenaisyys", "joulu", "uusivuosi"];

/** Päivämäärä Suomen ajassa */
export function helsinkiDate(at = new Date()) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(at);
  const get = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day") };
}

/** Teema annetulle päivälle (kuukausi 1–12) */
export function seasonFor({ y, m, d }: { y: number; m: number; d: number }): Season | null {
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

let cached: Season | null | undefined;
/** Tämän sivulatauksen teema (luetaan kerran) */
export function currentSeason(): Season | null {
  if (cached !== undefined) return cached;
  if (typeof window === "undefined") return null;
  const q = new URLSearchParams(window.location.search).get("teema") as Season | null;
  cached = q && SEASONS.includes(q) ? q : seasonFor(helsinkiDate());
  return cached;
}

/** Heron 3D-timantin sävy teeman mukaan */
export const seasonTint: Record<Season, { gem: string; spark: string }> = {
  juhannus: { gem: "#fff0d4", spark: "#ffe6bf" },
  halloween: { gem: "#ffad5c", spark: "#ff9a3d" },
  itsenaisyys: { gem: "#a8c6ff", spark: "#d4e3ff" },
  joulu: { gem: "#ffffff", spark: "#ffffff" },
  uusivuosi: { gem: "#ffe4a8", spark: "#ffe09a" },
};
