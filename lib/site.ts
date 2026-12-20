/**
 * Sivuston keskitetty sisältö: yrityksen tiedot, navigaatio, palvelut ja paketit.
 * Vaihda tiedot täällä, niin ne päivittyvät kaikille sivuille.
 */

export const site = {
  name: "Northglass Digital",
  shortName: "Northglass",
  tagline: "Verkkokumppani, joka hoitaa sivusi puolestasi.",
  description:
    "Northglass Digital on palveluyritysten verkkokumppani: suunnittelemme, kuvaamme, rakennamme ja hoidamme verkkosivusi puolestasi yhdellä kiinteällä hinnalla – ilman aloitusmaksua.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://toimisto-nettisivut.vercel.app",
  locale: "fi_FI",
  copyrightYear: 2026,
  contact: {
    phone: "+358 44 2300456",
    phoneHref: "tel:+358442300456",
    email: "cardetailing.helsinki1@gmail.com",
    businessId: "3549626-1",
    area: "Helsinki · Espoo · Vantaa · muu Suomi sopimuksen mukaan",
  },
} as const;

export const navLinks = [
  { href: "/", label: "Etusivu" },
  { href: "/palvelut", label: "Palvelut" },
  { href: "/asiakaskertomukset", label: "Asiakaskertomukset" },
  { href: "/meista", label: "Meistä" },
  { href: "/yhteystiedot", label: "Yhteystiedot" },
] as const;

/** Alatunnisteen Sivut-valikko: päävalikon sivut + sopimusehdot ja tietosuojaseloste (ei ylävalikossa). */
export const footerLinks = [
  ...navLinks,
  { href: "/sopimusehdot", label: "Yleiset sopimusehdot" },
  { href: "/tietosuoja", label: "Tietosuojaseloste" },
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
    short: "Näyttävät ja nopeat sivut, jotka tekevät kävijästä asiakkaan.",
    description:
      "Suunnittelemme ja rakennamme sivuston juuri sinun yrityksellesi. Se latautuu hetkessä, näyttää hyvältä jokaisella näytöllä ja ohjaa kävijän varaamaan, soittamaan tai pyytämään tarjouksen.",
    tags: ["UI-suunnittelu", "Next.js", "Animaatiot"],
    deliverables: [
      "Räätälöity ulkoasu ilman valmispohjia",
      "Mobiili ensin – toimii 375 px:stä 4K:hon",
      "Muutokset puolestasi – soitto tai viesti riittää",
      "Lighthouse-tulos 90+ tavoitteena",
    ],
    icon: "web",
  },
  {
    slug: "brandi",
    title: "Brändi ja ilme",
    short: "Logo, värit ja typografia, jotka kertovat kuka olet.",
    description:
      "Rakennamme visuaalisen identiteetin, joka erottuu kilpailijoista ja näkyy yhtenäisenä koko sivustollasi.",
    tags: ["Art direction", "Logo", "Typografia"],
    deliverables: [
      "Logo ja sen versiot",
      "Väripaletti ja fonttivalinnat",
      "Kevyt brändiohjeistus (PDF)",
      "Ilmeen soveltaminen koko sivustolle",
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
      "Tekninen hakukoneoptimointi",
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
      "Kuvaamme liiketilasi, palvelusi ja tunnelman paikan päällä – projektin alussa ja aina, kun haluat päivittää sivujen kuvia. Kuvaukset sisältyvät hintaan, ilman lisäkustannuksia.",
    tags: ["Valokuvaus", "Video", "Tunnelma"],
    deliverables: [
      "Kuvaukset aina tarvittaessa – sisältyy hintaan",
      "Käsitellyt kuvat verkkoon optimoituna",
      "Lyhyt tunnelmavideo sivuston etusivulle",
      "Käyttöoikeudet kaikkiin kanaviin",
    ],
    icon: "camera",
  },
  {
    slug: "avaimet-kateen",
    title: "Avaimet käteen",
    short: "Osaava tiimimme hoitaa kaiken puolestasi – ideasta julkaisuun ja sen jälkeen.",
    description:
      "Hoidamme koko kokonaisuuden: verkkotunnuksen, sähköpostit, ajanvarauksen, ilmeen, sisällöt, kuvat, sivut ja ylläpidon. Sinun ei tarvitse huolehtia mistään – olemme aina puhelun tai viestin päässä.",
    tags: ["Kumppanuus", "Verkkotunnus", "Kokonaisuus"],
    deliverables: [
      "Yksi yhteyshenkilö koko projektille",
      "Verkkotunnus nimiisi, sähköpostit ja hosting",
      "Tekstit, kuvat ja sivut valmiina",
      "Aina tavoitettavissa, myös äkillisissä muutoksissa",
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
      "Perus-hakukoneoptimointi",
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
    summary: "Premium-sivusto ja laajin kasvupaketti.",
    features: [
      "Rajaton sivumäärä",
      "3D- ja WebGL-elementit",
      "Täysi brändi-ilme",
      "Prioriteettituki ja jatkuva kehitys",
    ],
  },
] as const;

/**
 * Vuosimaksun säästö verrattuna 12 kuukausimaksuun, pyöristettynä alaspäin
 * 5 prosenttiyksikön tarkkuuteen (ei koskaan luvata enempää kuin todellinen säästö).
 */
export function yearlySaving(pkg: { monthly: number; yearly: number }) {
  const pct = (1 - pkg.yearly / (pkg.monthly * 12)) * 100;
  return Math.max(0, Math.floor(pct / 5) * 5);
}

/** Peruspilarit, jotka sisältyvät jokaiseen pakettiin. */
export const included = [
  { title: "Räätälöity suunnittelu", text: "Ei valmispohjia – jokainen sivusto suunnitellaan juuri sinun yrityksellesi." },
  { title: "Kuvaukset paikan päällä", text: "Kuvaamme liiketilasi ja palvelusi aina tarvittaessa ilman lisämaksua (pääkaupunkiseudulla)." },
  { title: "Muutokset puolestasi", text: "Ei hallintapaneeleja, ei salasanoja, ei opeteltavaa. Laita viesti – me teemme muutoksen, jopa minuuteissa." },
  { title: "Verkkotunnus ja ylläpito", text: "Verkkotunnus rekisteröidään sinun nimiisi, ja hoidamme hostingin, päivitykset ja tietoturvan." },
  { title: "Tarvittavat palvelut", text: "Ajanvaraus, arvostelut, analytiikka ja yrityssähköposti – käyttöönotettuina ja hintaan sisältyvinä." },
  { title: "Konvertoiva rakenne", text: "Jokainen sivu ohjaa kävijää kohti varausta, soittoa tai tarjouspyyntöä." },
] as const;

/** Tilauksen ehdot lyhyesti. */
export const terms = ["Ei aloitusmaksua", "Peru milloin tahansa ennen seuraavaa jaksoa", "Kiinteä hinta – ei yllätyslaskuja"] as const;
