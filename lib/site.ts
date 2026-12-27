/**
 * Sivuston keskitetty sisältö: yrityksen tiedot, navigaatio, palvelut ja paketit.
 * Vaihda tiedot täällä, niin ne päivittyvät kaikille sivuille.
 */

export const site = {
  name: "Northglass Digital",
  shortName: "Northglass",
  tagline: "Verkkokumppani, joka hoitaa sivusi puolestasi.",
  description:
    "Northglass Digital on helsinkiläinen verkkosivutoimisto ja palveluyritysten verkkokumppani: suunnittelemme, kuvaamme, rakennamme ja hoidamme verkkosivusi puolestasi yhdellä kiinteällä hinnalla – ilman aloitusmaksua.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://northglassdigital.fi",
  locale: "fi_FI",
  copyrightYear: 2026,
  contact: {
    phone: "+358 44 2300456",
    phoneHref: "tel:+358442300456",
    email: "contact@northglassdigital.fi",
    businessId: "3549626-1",
    area: "Helsinki · Espoo · Vantaa · muu Suomi sopimuksen mukaan",
  },
} as const;

export const navLinks = [
  { href: "/", label: "Etusivu" },
  { href: "/palvelut", label: "Palvelut" },
  { href: "/tietopankki", label: "Tietopankki" },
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
    short: "Sivusto, joka on suunniteltu yhteen tehtävään: tuomaan sinulle asiakkaita.",
    description:
      "Suunnittelemme ja rakennamme sivustosi alusta asti juuri sinun yrityksellesi, ilman valmispohjia. Se latautuu hetkessä, toimii jokaisella näytöllä ja ohjaa kävijän soittamaan, varaamaan tai pyytämään tarjouksen. Kun haluat muuttaa jotain, soitto tai viesti riittää.",
    tags: ["Räätälöity", "Mobiili", "Yhteydenotot"],
    deliverables: [
      "Räätälöity ulkoasu ilman valmispohjia",
      "Mobiili ensin – puhelimesta tablettiin ja tietokoneeseen",
      "Muutokset puolestasi – soitto tai viesti riittää",
      "Nopea lataus myös puhelimella",
    ],
    icon: "web",
  },
  {
    slug: "brandi",
    title: "Brändi ja ilme",
    short: "Yhtenäinen ilme, josta asiakas tunnistaa sinut ja muistaa sinut.",
    description:
      "Rakennamme yrityksellesi ilmeen, joka erottuu kilpailijoista ja näkyy samanlaisena kaikkialla, sivuilta somekuviin. Peak-paketissa viimeistelemme logosi, ja Maximum-paketissa suunnittelemme koko brändi-ilmeen logosta väreihin ja fontteihin.",
    tags: ["Logo", "Värit", "Tunnistettavuus"],
    deliverables: [
      "Ilmeen soveltaminen koko sivustolle",
      "Logon viimeistely (Peak)",
      "Täysi brändi-ilme: logo, värit ja typografia (Maximum)",
      "Kevyt brändiohjeistus (Maximum)",
    ],
    icon: "brand",
  },
  {
    slug: "hakukoneoptimointi",
    title: "Hakukoneoptimointi ja ylläpito",
    short: "Löydyt Googlesta, kun asiakas etsii, ja sivusi pysyvät aina kunnossa.",
    description:
      "Rakennamme sivuston niin, että Google ymmärtää, mitä teet ja missä. Huolehdimme päivityksistä, varmuuskopioista ja tietoturvasta puolestasi, joten sinun ei tarvitse ajatella sivuja lainkaan. Peak- ja Maximum-paketeissa näet raporteista, kuinka moni sivuillasi käy ja ottaa yhteyttä.",
    tags: ["Google", "Ylläpito", "Raportit"],
    deliverables: [
      "Tekninen hakukoneoptimointi",
      "Päivitykset, varmuuskopiot ja tietoturva",
      "Kävijätiedot ja raportointi (Peak)",
      "Kattava raportointi: tilastot, yhteydenotot ja näkyvyys (Maximum)",
    ],
    icon: "seo",
  },
  {
    slug: "tekoalyoptimointi",
    title: "Tekoälyoptimointi",
    short: "Kun asiakas kysyy tekoälyltä suositusta, vastauksessa näkyy sinun yrityksesi.",
    description:
      "Yhä useampi kysyy palvelusuositukset suoraan ChatGPT:ltä tai Googlen tekoälyltä. Muokkaamme sivustosi sisällön ja rakenteen sellaisiksi, että tekoäly ymmärtää palvelusi ja osaa suositella niitä. Sisältyy Peak- ja Maximum-paketteihin.",
    tags: ["ChatGPT", "Google AI", "Suosittelu"],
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
    title: "Tila- ja palvelukuvaukset",
    short: "Oikeat kuvat ja videot sinun tiloistasi ja palveluistasi, ei kuvapankista.",
    description:
      "Tulemme paikan päälle ja kuvaamme tilasi, palvelusi ja tunnelman, joka erottaa sinut muista. Kuvaamme projektin alussa ja aina, kun haluat päivittää kuvia. Kuvaukset sisältyvät Peak- ja Maximum-paketteihin ilman lisämaksua.",
    tags: ["Valokuvat", "Video", "Paikan päällä"],
    deliverables: [
      "Kuvaukset aina tarvittaessa (Peak ja Maximum)",
      "Laajempi esittelyvideo palvelusta tai tiloista (Maximum)",
      "Käsitellyt kuvat verkkoon optimoituna",
      "Lyhyt tunnelmavideo sivuston etusivulle",
      "Käyttöoikeudet kaikkiin kanaviin",
    ],
    icon: "camera",
  },
  {
    slug: "avaimet-kateen",
    title: "Avaimet käteen",
    short: "Yksi kumppani viiden eri tekijän sijaan, ja kaikki hoituu puolestasi.",
    description:
      "Verkkotunnus, ilme, tekstit, kuvat, sivut ja ylläpito tulevat yhdeltä kumppanilta yhdellä kiinteällä hinnalla. Sinulla on yksi yhteyshenkilö, joka vastaa puhelimeen myös silloin, kun tarvitset muutosta heti.",
    tags: ["Yksi kumppani", "Kiinteä hinta", "Kokonaisuus"],
    deliverables: [
      "Yksi yhteyshenkilö koko projektille",
      "Verkkotunnus nimiisi, hosting ja varmuuskopiot",
      "Tekstit, kuvat ja sivut valmiina",
      "Aina tavoitettavissa, myös äkillisissä muutoksissa",
    ],
    icon: "key",
  },
];

/** Paketit: hinnat ja sisällöt. Peak ja Maximum sisältävät aina edellisen paketin. */
export const packages = [
  {
    name: "Base",
    monthly: 159,
    yearly: 1619,
    summary: "Räätälöity ja nopea sivusto yritykselle, jolla on jo omaa kuvamateriaalia.",
    features: [
      "Enintään 5 sivua",
      "Räätälöity suunnittelu ilman valmispohjia",
      "Optimoitu puhelimelle, tabletille ja tietokoneelle",
      "Räätälöidyt animaatiot ja 3D-elementit",
      "Konvertoiva rakenne",
      "Muutokset puolestasi",
      "Verkkotunnus, hosting, ylläpito ja varmuuskopiointi",
      "Tekninen hakukoneoptimointi",
      "Yhteydenotot omaan sähköpostiisi",
    ],
  },
  {
    name: "Peak",
    monthly: 309,
    yearly: 2959,
    highlighted: true,
    summary: "Kasvavalle yritykselle – kuvaamme sivuston kuvat ja videot paikan päällä.",
    features: [
      "Kaikki Basen sisältö",
      "Enintään 10 sivua",
      "Ajanvaraus ja arvostelut",
      "Kuvaukset paikan päällä – valokuvat ja videot",
      "Logon viimeistely",
      "Tekoälyhakunäkyvyys (AI search)",
      "Kävijätiedot ja raportointi",
      "Evästeasetukset – evästeilmoitus ja tietosuojaselosteen päivitys",
    ],
  },
  {
    name: "Maximum",
    monthly: 519,
    yearly: 5289,
    summary: "Laajin kokonaisuus: täysi brändi-ilme, kaksi kieltä ja kattava raportointi.",
    features: [
      "Kaikki Peakin sisältö",
      "Rajaton sivumäärä",
      "Kieliversiot: suomi ja englanti",
      "Täysi brändi-ilme",
      "Kattava raportointi – tilastoseuranta, yhteydenotot ja näkyvyys",
      "Konversio-optimointi – heikot kohdat parannetaan tulosten perusteella",
      "Laajempi videotuotanto – esittelyvideo palvelusta tai tiloista",
      "Prioriteettituki – muutokset saman arkipäivän aikana",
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
  { title: "Toimii kaikilla laitteilla", text: "Sivusto suunnitellaan ja testataan puhelimelle, tabletille ja tietokoneelle – mobiili ensin." },
  { title: "Animaatiot ja 3D-elementit", text: "Räätälöidyt animaatiot ja 3D-elementit, jotka tekevät sivustosta mieleenpainuvan." },
  { title: "Konvertoiva rakenne", text: "Jokainen sivu ohjaa kävijää kohti varausta, soittoa tai tarjouspyyntöä." },
  { title: "Muutokset puolestasi", text: "Ei hallintapaneeleja, ei salasanoja, ei opeteltavaa. Laita viesti – me teemme muutoksen, jopa minuuteissa." },
  { title: "Verkkotunnus ja ylläpito", text: "Verkkotunnus rekisteröidään sinun nimiisi, ja hoidamme hostingin, päivitykset, tietoturvan ja varmuuskopioinnin." },
  { title: "Tekninen hakukoneoptimointi", text: "Nopea, saavutettava ja hakukoneille selkeä sivusto heti julkaisusta lähtien." },
  { title: "Yhteydenotot suoraan sinulle", text: "Lomakkeet ja muut yhteydenotot ohjataan haluamaasi sähköpostiosoitteeseen." },
] as const;

/** Tilauksen ehdot lyhyesti. */
export const terms = ["Ei aloitusmaksua", "Peru milloin tahansa ennen seuraavaa jaksoa", "Kiinteä hinta – ei yllätyslaskuja"] as const;
