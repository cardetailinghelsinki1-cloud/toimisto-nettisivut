import type { Step } from "@/components/sections/ProcessTimeline";
import type { FaqItem } from "@/components/sections/Faq";

/** Työprosessin vaiheet (Palvelut-sivu). Kestot ovat arvioita. */
export const processSteps: Step[] = [
  {
    title: "Kartoitus",
    duration: "1 viikko",
    text: "Tutustumme yritykseesi, asiakkaisiisi ja kilpailijoihin. Selvitämme, mitä sivuston pitää saada aikaan – ja miten sen onnistumista mitataan.",
    points: ["Aloituspalaveri (paikan päällä tai etänä)", "Tavoitteet ja mittarit", "Sisältö- ja sivukartta", "Kiinteä tarjous ja aikataulu"],
  },
  {
    title: "Suunnittelu",
    duration: "1–3 viikkoa",
    text: "Luomme ilmeen ja ulkoasun, kirjoitamme tekstit ja tarvittaessa kuvaamme liiketilasi. Näet suunnitelman ennen kuin riviäkään koodia kirjoitetaan.",
    points: ["Visuaalinen suunta ja brändi", "Ulkoasu desktopille ja mobiilille", "Tekstit ja hakukoneoptimointi", "Tilakuvaukset tarvittaessa"],
  },
  {
    title: "Toteutus",
    duration: "2–4 viikkoa",
    text: "Rakennamme sivuston nopeaksi, saavutettavaksi ja helposti päivitettäväksi. Saat esikatselulinkin, jossa näet edistymisen koko ajan.",
    points: ["Räätälöity koodi ja animaatiot", "Testaus eri laitteilla", "Suorituskyky ja saavutettavuus", "Analytiikka ja lomakkeet"],
  },
  {
    title: "Julkaisu ja tuki",
    duration: "Jatkuva",
    text: "Julkaisemme sivuston, siirrämme domainin ja koulutamme sinut. Sen jälkeen pidämme sivut kunnossa ja kehitämme niitä tulosten perusteella.",
    points: ["Julkaisu ja domainin kytkentä", "Käyttökoulutus", "Ylläpito ja tietoturvapäivitykset", "Kuukausiraportti ja kehitysehdotukset"],
  },
];

/** Usein kysytyt kysymykset (Palvelut-sivu). [TÄYDENNÄ] tarkista vastaukset. */
export const faqs: FaqItem[] = [
  {
    q: "Paljonko uudet verkkosivut maksavat?",
    a: "Paketit alkavat 129 €/kk tai 1 119 €/vuosi (alv 0 %). Lopullinen hinta riippuu sivujen määrästä ja tarvittavista lisäpalveluista – saat aina kiinteän tarjouksen ennen aloitusta.",
  },
  {
    q: "Kauanko sivuston tekeminen kestää?",
    a: "Tyypillinen projekti valmistuu 4–8 viikossa. Pienet kotisivut voivat valmistua nopeamminkin, laajemmat kokonaisuudet ja brändityö vievät enemmän aikaa. Sovimme aikataulun yhdessä heti alussa.",
  },
  {
    q: "Mitä eroa on kuukausimaksulla ja vuosimaksulla?",
    a: "Kuukausimaksussa maksat kuukausittain, vuosimaksussa koko vuoden kerralla – ja edullisemmin. Esimerkiksi Base maksaa vuosimaksuna 1 119 €, kun kuukausimaksulla vuosi maksaa 12 × 129 € = 1 548 €.",
  },
  {
    q: "Voinko päivittää sivuja itse?",
    a: "Kyllä. Toteutamme sivuston niin, että tekstien, kuvien ja esimerkiksi aukioloaikojen päivittäminen onnistuu ilman koodaustaitoja. Koulutamme sinut julkaisun yhteydessä.",
  },
  {
    q: "Mitä tekoälyoptimointi tarkoittaa?",
    a: "Yhä useampi etsii palveluita ChatGPT:n, Clauden tai Googlen tekoälyvastausten kautta. Rakennamme sisällön, rakenteisen datan ja usein kysytyt kysymykset niin, että tekoälyt ymmärtävät, mitä teet ja kenelle – ja osaavat suositella sinua.",
  },
  {
    q: "Kuvaatteko myös liiketilamme?",
    a: "Kyllä. Tilakuvauksissa tulemme paikan päälle ja kuvaamme tilat, tuotteet ja tunnelman. Saat valmiit, verkkoon optimoidut kuvat ja lyhyen videon, joita voit käyttää sivuilla ja somessa.",
  },
  {
    q: "Hoidatteko domainin ja sähköpostit?",
    a: "Avaimet käteen -palvelussa hoidamme domainin, sähköpostit ja hostingin puolestasi. Jos sinulla on jo domain, siirrämme tai kytkemme sen uuteen sivustoon.",
  },
  {
    q: "Missä toimitte?",
    a: "Toimimme pääkaupunkiseudulla (Helsinki, Espoo, Vantaa) ja etänä koko Suomessa. Kuvaukset ja tapaamiset onnistuvat paikan päällä pääkaupunkiseudulla, muualla sopimuksen mukaan.",
  },
];
