/**
 * [ESIMERKKI] Asiakaskertomukset ovat paikkamerkkejä – EI oikeita asiakkaita.
 * Vaihda tilalle oikeat lainaukset (lupa asiakkaalta), nimet, roolit ja yritykset.
 */
export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  company: string;
  rating: number;
  example: boolean;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "[ESIMERKKI] Uudet sivut näyttävät juuri siltä kuin yrityksemme haluaa näyttää. Yhteydenottoja tulee nyt viikoittain suoraan lomakkeelta.",
    name: "[ESIMERKKI] Asiakkaan nimi",
    role: "Toimitusjohtaja",
    company: "Esimerkkiyritys Oy",
    rating: 5,
    example: true,
  },
  {
    quote:
      "[ESIMERKKI] Saimme kaiken yhdeltä tekijältä: kuvaukset, ilmeen ja sivut. Projekti eteni sovitussa aikataulussa, eikä meidän tarvinnut huolehtia teknisistä asioista.",
    name: "[ESIMERKKI] Asiakkaan nimi",
    role: "Yrittäjä",
    company: "Esimerkkiliike",
    rating: 5,
    example: true,
  },
  {
    quote:
      "[ESIMERKKI] Viestintä oli selkeää alusta loppuun, ja lopputulos ylitti odotukset. Sivusto latautuu nopeasti myös puhelimella.",
    name: "[ESIMERKKI] Asiakkaan nimi",
    role: "Markkinointipäällikkö",
    company: "Esimerkki Group",
    rating: 5,
    example: true,
  },
];
