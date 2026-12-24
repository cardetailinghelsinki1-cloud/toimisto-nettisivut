/**
 * Projektit (Valitut työt, tunnelin näytöt ja referenssit).
 * [ESIMERKKI] Kaikki alla olevat ovat KONSEPTEJA – kuvitteellisia yrityksiä,
 * jotka vaihdetaan oikeisiin referensseihin, kun niitä on.
 */
export type Project = {
  slug: string;
  name: string;
  industry: string;
  year: string;
  /** Projektikortin iso kuva (2048 px) */
  image: string;
  /** Tunnelin tekstuuri desktopille (1344 px) */
  texture: string;
  /** Tunnelin tekstuuri mobiilille (672 px) */
  imageSm: string;
  summary: string;
  tags: string[];
  concept: boolean;
};

const img = (n: string) => ({
  image: `/media/projektit/${n}.webp`,
  texture: `/media/projektit/${n}-tex.webp`,
  imageSm: `/media/projektit/${n}-sm.webp`,
});

export const projects: Project[] = [
  {
    slug: "saaristo-bistro",
    name: "Saaristo Bistro",
    industry: "Ravintola",
    year: "2026",
    ...img("ravintola"),
    summary: "Tunnelmallinen ravintolasivusto, jossa pöytävaraus on aina yhden klikkauksen päässä.",
    tags: ["Verkkosivut", "Pöytävaraus", "Kuvaukset"],
    concept: true,
  },
  {
    slug: "hohde-siivous",
    name: "Hohde Siivous",
    industry: "Siivousyritys",
    year: "2026",
    ...img("siivous"),
    summary: "Raikas siivousyrityksen sivusto, jossa palvelut, hinnat ja tarjouspyyntö löytyvät heti.",
    tags: ["Verkkosivut", "Tarjouspyyntö", "SEO"],
    concept: true,
  },
  {
    slug: "vire-sahko",
    name: "Vire Sähkö",
    industry: "Sähköurakointi",
    year: "2026",
    ...img("sahko"),
    summary: "Sähköurakoitsijan vahva ja selkeä sivusto, joka rakentaa luottamusta ja tuo tarjouspyyntöjä.",
    tags: ["Brändi", "Verkkosivut", "Tekoälyoptimointi"],
    concept: true,
  },
  {
    slug: "kahvila-hamara",
    name: "Kahvila Hämärä",
    industry: "Kahvila",
    year: "2026",
    ...img("kahvila"),
    summary: "Lämmin ja leikkisä ilme kaupunkikahvilalle – menu, aukioloajat ja sijainti heti näkyvillä.",
    tags: ["Brändi", "Verkkosivut", "Aukioloajat"],
    concept: true,
  },
  {
    slug: "hierontastudio-huokaus",
    name: "Hierontastudio Huokaus",
    industry: "Hieronta",
    year: "2026",
    ...img("hieronta"),
    summary: "Rauhallinen hierontastudion sivusto, jossa hoidot, hinnat ja ajanvaraus ovat yhden napautuksen päässä.",
    tags: ["Verkkosivut", "Ajanvaraus", "Tilakuvaus"],
    concept: true,
  },
  {
    slug: "studio-sade",
    name: "Studio Säde",
    industry: "Kampaamo",
    year: "2026",
    ...img("kampaamo"),
    summary: "Kevyt ja elegantti kampaamosivusto, jossa ajanvaraus toimii suoraan puhelimella.",
    tags: ["Verkkosivut", "Ajanvaraus", "Tilakuvaus"],
    concept: true,
  },
  {
    slug: "rakennus-vahva",
    name: "Rakennus Vahva",
    industry: "Rakennusala",
    year: "2026",
    ...img("rakennus"),
    summary: "Rakennusliikkeen vahva ja selkeä sivusto, joka kerää tarjouspyyntöjä ja rakentaa luottamusta.",
    tags: ["Verkkosivut", "SEO", "Tekoälyoptimointi"],
    concept: true,
  },
];
