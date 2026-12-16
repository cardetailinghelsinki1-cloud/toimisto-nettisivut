/**
 * Sivuston keskitetty sisältö: yrityksen tiedot, navigaatio, palvelut ja paketit.
 * Vaihda tiedot täällä, niin ne päivittyvät kaikille sivuille.
 */

export const site = {
  name: "Northglass Digital",
  shortName: "Northglass",
  tagline: "Premium-verkkosivut, jotka jäävät mieleen.",
  description:
    "Northglass Digital suunnittelee ja rakentaa elokuvamaisia, nopeita ja hakukoneystävällisiä verkkosivuja suomalaisille yrityksille – avaimet käteen.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://toimisto-nettisivut.vercel.app",
  locale: "fi_FI",
  copyrightYear: 2026,
  contact: {
    phone: "+358 44 2300456",
    phoneHref: "tel:+358442300456",
    email: "cardetailing.helsinki1@gmail.com",
    businessId: "3549626-1",
    area: "Helsinki · Espoo · Vantaa · koko Suomi etänä",
  },
} as const;

export const navLinks = [
  { href: "/", label: "Etusivu" },
  { href: "/palvelut", label: "Palvelut" },
  { href: "/asiakaskertomukset", label: "Asiakaskertomukset" },
  { href: "/meista", label: "Meistä" },
  { href: "/yhteystiedot", label: "Yhteystiedot" },
] as const;

export type ServiceIcon = "web" | "brand" | "seo" | "ai" | "camera" | "key";

export type Service = {
  slug: string;
  title: string;
  short: string;
  description: string;
  tags: string[];
  deliverables: string[];
  icon: ServiceIcon;
};

export const services: Service[] = [
  {
    slug: "verkkosivut",
    title: "Verkkosivut",
    short: "Nopeat, animoidut ja helposti päivitettävät sivut.",
    description:
      "Suunnittelemme ja rakennamme sivuston, joka latautuu hetkessä, näyttää hyvältä jokaisella näytöllä ja ohjaa kävijän ottamaan yhteyttä.",
    tags: ["UI-suunnittelu", "Next.js", "Animaatiot"],
    deliverables: [
      "Räätälöity ulkoasu ilman valmispohjia",
      "Mobiili ensin – toimii 375 px:stä 4K:hon",
      "Sisällönhallinta tai helppo päivitys",
      "Lighthouse-tulos 90+ tavoitteena",
    ],
    icon: "web",
  },
  {
    slug: "brandi",
    title: "Brändi ja ilme",
    short: "Logo, värit ja typografia, jotka kertovat kuka olet.",
    description:
      "Rakennamme visuaalisen identiteetin, joka erottuu kilpailijoista ja pysyy yhtenäisenä verkossa, somessa ja painotuotteissa.",
    tags: ["Art direction", "Logo", "Typografia"],
    deliverables: [
      "Logo ja sen versiot",
      "Väripaletti ja fonttivalinnat",
      "Kevyt brändiohjeistus (PDF)",
      "Somepohjat ja käyntikortti",
    ],
    icon: "brand",
  },
  {
    slug: "hakukoneoptimointi",
    title: "Hakukoneoptimointi ja ylläpito",
    short: "Näkyvyyttä Googlessa ja sivut, jotka pysyvät kunnossa.",
    description:
      "Teknisesti kunnossa oleva sivusto, oikeat avainsanat ja säännöllinen ylläpito. Sinä keskityt liiketoimintaan, me pidämme sivut iskussa.",
    tags: ["SEO", "Analytiikka", "Ylläpito"],
    deliverables: [
      "Tekninen SEO ja Google Business -profiili",
      "Avainsanatutkimus ja sisältösuositukset",
      "Kuukausiraportti kävijöistä",
      "Päivitykset, varmuuskopiot ja tietoturva",
    ],
    icon: "seo",
  },
  {
    slug: "tekoalyoptimointi",
    title: "Tekoälyoptimointi",
    short: "Löydy myös ChatGPT:n, Clauden ja Googlen tekoälyvastauksista.",
    description:
      "Yhä useampi etsii palveluita tekoälyltä. Rakennamme sisällön ja rakenteen niin, että tekoälyhaut ymmärtävät ja suosittelevat yritystäsi.",
    tags: ["AI-haku", "Rakenteinen data", "Sisältö"],
    deliverables: [
      "Rakenteinen data (schema.org)",
      "Tekoälylle selkeä sisältörakenne",
      "UKK-sisällöt asiakkaiden kysymyksiin",
      "Näkyvyyden seuranta tekoälyhauissa",
    ],
    icon: "ai",
  },
  {
    slug: "kuvaukset",
    title: "Tilakuvaukset",
    short: "Valokuvat ja videot liiketilastasi suoraan sivuille.",
    description:
      "Kuvaamme liiketilasi, tuotteesi ja tunnelman paikan päällä. Saat valmiit, sivuille optimoidut kuvat ja videot, joita voit käyttää myös somessa.",
    tags: ["Valokuvaus", "Video", "Some-sisältö"],
    deliverables: [
      "Kuvauspäivä liiketilassasi",
      "Käsitellyt kuvat verkkoon optimoituna",
      "Lyhyt tunnelmavideo heroon ja someen",
      "Käyttöoikeudet kaikkiin kanaviin",
    ],
    icon: "camera",
  },
  {
    slug: "avaimet-kateen",
    title: "Avaimet käteen",
    short: "Kaikki yhdeltä tekijältä: ideasta julkaisuun ja sen jälkeen.",
    description:
      "Hoidamme koko paketin: domainin, sähköpostit, ilmeen, sisällöt, kuvat, sivut ja ylläpidon. Sinun ei tarvitse huolehtia mistään teknisestä.",
    tags: ["Projektinhallinta", "Domain", "Kokonaisuus"],
    deliverables: [
      "Yksi yhteyshenkilö koko projektille",
      "Domain, sähköpostit ja hosting",
      "Tekstit, kuvat ja sivut valmiina",
      "Koulutus ja jatkuva tuki",
    ],
    icon: "key",
  },
];

/** [ESIMERKKI] Pakettien sisällöt ovat luonnoksia – hinnat ovat oikeat. */
export const packages = [
  {
    name: "Base",
    monthly: 129,
    yearly: 1119,
    summary: "Selkeä ja nopea kotisivu pienelle yritykselle.",
    features: [
      "Enintään 5 sivua",
      "Mobiilioptimoitu ulkoasu",
      "Yhteydenottolomake",
      "Perus-SEO ja Google Business",
      "Ylläpito ja tietoturvapäivitykset",
    ],
  },
  {
    name: "Peak",
    monthly: 249,
    yearly: 2779,
    highlighted: true,
    summary: "Kasvavalle yritykselle, joka haluaa erottua.",
    features: [
      "Enintään 10 sivua",
      "Räätälöidyt animaatiot",
      "Laajempi SEO ja tekoälyoptimointi",
      "Brändin päivitys ja logo",
      "Kuukausiraportti ja kehitystunnit",
    ],
  },
  {
    name: "Maximum",
    monthly: 369,
    yearly: 3869,
    summary: "Avaimet käteen: premium-sivusto ja kaikki sisällöt.",
    features: [
      "Rajaton sivumäärä",
      "3D- ja WebGL-elementit",
      "Tilakuvaukset (kuvat ja video)",
      "Täysi brändi-ilme",
      "Prioriteettituki ja jatkuva kehitys",
    ],
  },
] as const;
