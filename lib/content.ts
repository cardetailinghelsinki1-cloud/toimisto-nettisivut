import type { Step } from "@/components/sections/ProcessTimeline";
import type { FaqItem } from "@/components/sections/Faq";

/** Työprosessin vaiheet (Palvelut-sivu). Kestot ovat arvioita. */
export const processSteps: Step[] = [
  {
    title: "Kartoitus",
    duration: "1 viikko",
    text: "Tutustumme yritykseesi, asiakkaisiisi ja kilpailijoihin. Selvitämme, mitä sivuston pitää saada aikaan – ja miten sen onnistumista mitataan.",
    points: ["Aloituspalaveri (paikan päällä tai etänä)", "Tavoitteet ja mittarit", "Sisältö- ja sivukartta", "Sopiva paketti ja aikataulu"],
  },
  {
    title: "Suunnittelu",
    duration: "1–3 viikkoa",
    text: "Luomme ilmeen ja ulkoasun, kirjoitamme tekstit ja kuvaamme liiketilasi paikan päällä. Näet suunnitelman ennen kuin riviäkään koodia kirjoitetaan.",
    points: ["Visuaalinen suunta ja brändi", "Ulkoasu desktopille ja mobiilille", "Tekstit ja hakukoneoptimointi", "Kuvaukset paikan päällä"],
  },
  {
    title: "Toteutus",
    duration: "2–4 viikkoa",
    text: "Rakennamme sivuston nopeaksi, saavutettavaksi ja konvertoivaksi. Kytkemme mukaan tarvittavat palvelut, kuten ajanvarauksen. Saat esikatselulinkin, jossa näet edistymisen koko ajan.",
    points: ["Räätälöity koodi ja animaatiot", "Testaus eri laitteilla", "Suorituskyky ja saavutettavuus", "Ajanvaraus, analytiikka ja lomakkeet"],
  },
  {
    title: "Julkaisu ja tuki",
    duration: "Jatkuva",
    text: "Julkaisemme sivuston ja kytkemme verkkotunnuksen. Sen jälkeen hoidamme sivut puolestasi: teemme muutokset, kuvaamme uutta sisältöä ja kehitämme sivuja tulosten perusteella.",
    points: ["Julkaisu ja verkkotunnuksen kytkentä", "Muutokset soitolla tai viestillä", "Ylläpito ja tietoturvapäivitykset", "Kuukausiraportti ja kehitysehdotukset"],
  },
];

/** Usein kysytyt kysymykset (Palvelut-sivu ja etusivu). [TÄYDENNÄ] tarkista vastaukset. */
export const faqs: FaqItem[] = [
  {
    q: "Mitä kiinteään hintaan sisältyy?",
    a: "Kaikki, mitä sivustosi tarvitsee: räätälöity suunnittelu, kuvaukset paikan päällä, sivujen rakentaminen, ylläpito, hosting, verkkotunnus ja tarvittavat kolmannen osapuolen palvelut, kuten ajanvaraus, arvostelut, analytiikka ja yrityssähköposti. Myös kaikki muutokset teemme puolestasi. Laajemmissa paketeissa mukana on lisäksi esimerkiksi hakukone- ja tekoälynäkyvyyden kehittäminen sekä kuukausiraportit.",
  },
  {
    q: "Paljonko verkkosivut maksavat?",
    a: "Paketit alkavat 129 €/kk tai 1 299 €/vuosi (alv 0 %). Hinta on kiinteä, eikä erillistä aloitusmaksua ole – maksat vain valitsemasi paketin kuukausi- tai vuosimaksun.",
  },
  {
    q: "Mitä eroa on kuukausimaksulla ja vuosimaksulla?",
    a: "Palvelu on sama. Kuukausimaksussa maksat kuukausittain, vuosimaksussa koko vuoden kerralla – ja edullisemmin. Esimerkiksi suosituin pakettimme Peak maksaa vuosimaksuna 2 239 €, kun kuukausimaksulla vuosi maksaa 12 × 249 € = 2 988 € – säästät 25 %.",
  },
  {
    q: "Miten tilaus uusiutuu ja voiko sen perua?",
    a: "Vuosimaksulla hoidamme sivujasi vuoden maksupäivästä alkaen, kuukausimaksulla kuukauden kerrallaan. Tilaus uusiutuu automaattisesti, ja voit perua sen milloin tahansa ennen seuraavan jakson alkua. Aloitusmaksua ei ole.",
  },
  {
    q: "Pitääkö minun päivittää sivuja itse?",
    a: "Ei tarvitse. Ei hallintapaneeleja, ei salasanoja, ei opeteltavaa – laita viesti tai soita, niin teemme muutoksen, jopa minuuteissa. Olemme tavoitettavissa myös äkillisissä muutoksissa, kuten poikkeavissa aukioloajoissa.",
  },
  {
    q: "Kuvaatteko myös liiketilamme?",
    a: "Kyllä – ja se sisältyy hintaan. Kuvaamme liiketilasi, palvelusi ja tunnelman paikan päällä projektin alussa ja aina, kun haluat päivittää sivujen kuvia tai videoita, ilman lisäkustannuksia (kohtuullisen käytön puitteissa pääkaupunkiseudulla).",
  },
  {
    q: "Hoidatteko verkkotunnuksen ja sähköpostit?",
    a: "Kyllä. Jos sinulla on jo verkkotunnus ja sivut, rakennamme uudet sivut samaan osoitteeseen vanhojen tilalle. Jos verkkotunnusta ei ole, hankimme sen ja rekisteröimme sen sinun nimiisi – omistat sen aina, mutta hoidamme kaiken teknisen puolestasi. Yrityssähköposti ja hosting sisältyvät hintaan.",
  },
  {
    q: "Kauanko sivuston tekeminen kestää?",
    a: "Tyypillinen projekti valmistuu 4–8 viikossa. Pienet kotisivut voivat valmistua nopeamminkin, laajemmat kokonaisuudet ja brändityö vievät enemmän aikaa. Sovimme aikataulun yhdessä heti alussa.",
  },
  {
    q: "Mitä tekoälyoptimointi tarkoittaa?",
    a: "Yhä useampi etsii palveluita ChatGPT:n, Clauden tai Googlen tekoälyvastausten kautta. Rakennamme sisällön, rakenteisen datan ja usein kysytyt kysymykset niin, että tekoälyt ymmärtävät, mitä teet ja kenelle – ja osaavat suositella sinua.",
  },
  {
    q: "Teettekö verkkokauppoja?",
    a: "Emme. Keskitymme palveluyritysten sivustoihin, joiden tavoitteena on saada kävijä varaamaan, soittamaan tai pyytämään tarjousta. Verkkokauppaa pyörittävät yritykset haluavat yleensä hallita sivujaan itse – meidän mallissamme taas hoidamme kaiken puolestasi.",
  },
  {
    q: "Missä toimitte?",
    a: "Toimimme pääkaupunkiseudulla (Helsinki, Espoo, Vantaa). Toteutamme projekteja myös muualla Suomessa – silloin paikan päällä tehtävistä kuvauksista ja niiden kustannuksista sovitaan erikseen.",
  },
];
