/**
 * [TÄYDENNÄ] Tiimin jäsenet. Kuvat: lisää oikea valokuva polkuun /public/media/tiimi/
 * ja aseta `image`. Ilman kuvaa näytetään nimikirjaimet.
 */
export type Member = { name: string; role: string; initials: string; bio: string; image?: string };

export const team: Member[] = [
  { name: "[TÄYDENNÄ: Nimi]", role: "Perustaja, Creative Director", initials: "NG", bio: "[TÄYDENNÄ: lyhyt esittely, 1–2 lausetta]" },
  { name: "[TÄYDENNÄ: Nimi]", role: "Kehittäjä", initials: "—", bio: "[TÄYDENNÄ: lyhyt esittely, 1–2 lausetta]" },
  { name: "[TÄYDENNÄ: Nimi]", role: "Valokuvaaja ja videotuottaja", initials: "—", bio: "[TÄYDENNÄ: lyhyt esittely, 1–2 lausetta]" },
];
