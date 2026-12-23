import type { Step } from "@/components/sections/ProcessTimeline";
import type { FaqItem } from "@/components/sections/Faq";

/** Työprosessin vaiheet (Palvelut-sivu). Kestot ovat arvioita. */
export const processSteps: Step[] = [
  {
    title: "Kartoitus",
    duration: "1–2 päivää",
    text: "Tutustumme yritykseesi, asiakkaisiisi ja kilpailijoihin. Selvitämme, mitä sivuston pitää saada aikaan – ja miten sen onnistumista mitataan.",
    points: ["Aloituspalaveri (paikan päällä tai etänä)", "Tavoitteet ja mittarit", "Sisältö- ja sivukartta", "Sopiva paketti ja aikataulu"],
  },
  {
    title: "Suunnittelu",
    duration: "2–5 päivää",
    text: "Luomme ulkoasun ja kirjoitamme tekstit. Peak- ja Maximum-paketeissa kuvaamme myös liiketilasi paikan päällä. Näet suunnitelman ennen kuin riviäkään koodia kirjoitetaan.",
    points: ["Visuaalinen suunta ja ilme", "Ulkoasu desktopille ja mobiilille", "Tekstit ja hakukoneoptimointi", "Kuvaukset paikan päällä (Peak ja Maximum)"],
  },
  {
    title: "Toteutus",
    duration: "1–2 viikkoa",
    text: "Rakennamme sivuston nopeaksi, saavutettavaksi ja konvertoivaksi. Kytkemme mukaan tarvittavat palvelut, kuten yhteydenottolomakkeet sekä Peak- ja Maximum-paketeissa ajanvarauksen. Saat esikatselulinkin, jossa näet edistymisen koko ajan.",
    points: ["Räätälöity koodi ja animaatiot", "Testaus eri laitteilla", "Suorituskyky ja saavutettavuus", "Lomakkeet ja tarvittavat palvelut"],
  },
  {
    title: "Julkaisu ja tuki",
    duration: "Jatkuva",
    text: "Julkaisemme sivuston ja kytkemme verkkotunnuksen. Sen jälkeen hoidamme sivut puolestasi: teemme muutokset, päivitämme sisältöä ja kehitämme sivuja tulosten perusteella.",
    points: ["Julkaisu ja verkkotunnuksen kytkentä", "Muutokset soitolla tai viestillä", "Ylläpito, tietoturva ja varmuuskopiot", "Raportointi ja kehitysehdotukset (Peak ja Maximum)"],
  },
];

/** Usein kysytyt kysymykset (Palvelut-sivu ja etusivu). [TÄYDENNÄ] tarkista vastaukset. */
export const faqs: FaqItem[] = [
  {
    q: "Kenelle palvelunne sopii?",
    a: "Palvelumme sopii palveluyritykselle, jonka asiakkaat varaavat ajan, soittavat tai pyytävät tarjousta – esimerkiksi remontti- ja siivousyritykselle, kahvilalle, kampaamolle tai tilitoimistolle. Yhteistä asiakkaillemme on, että he haluavat sivuston, joka näyttää yhtä hyvältä kuin heidän palvelunsa ja tuo uusia asiakkaita, mutta heillä ei ole aikaa tai halua opetella sivujen tekemistä ja päivittämistä itse. He arvostavat yhtä yhteyshenkilöä, joka hoitaa kaiken, sekä ennustettavaa kiinteää kuukausihintaa ilman aloitusmaksua ja yllätyslaskuja. Palvelu sopii sekä uudelle yritykselle, joka tarvitsee ensimmäisen kunnollisen sivustonsa, että vakiintuneelle yritykselle, jonka vanhat sivut eivät enää vastaa sen laatua. Verkkokauppoja emme tee.",
  },
  {
    q: "Mitä kiinteään hintaan sisältyy?",
    a: "Jokaisessa paketissa on räätälöity suunnittelu ilman valmispohjia, räätälöidyt animaatiot ja 3D-elementit, sivujen rakentaminen, tekninen hakukoneoptimointi, verkkotunnus, hosting, ylläpito, tietoturva ja varmuuskopiointi. Myös kaikki muutokset teemme puolestasi. Peak lisää ajanvarauksen ja arvostelut, kuvaukset paikan päällä, logon viimeistelyn, tekoälyhakunäkyvyyden, kävijäraportoinnin ja evästeasetukset. Maximum lisää rajattoman sivumäärän, suomen- ja englanninkielisen version, täyden brändi-ilmeen, kattavan raportoinnin, konversio-optimoinnin, laajemman videotuotannon ja prioriteettituen, jolloin muutokset tehdään saman arkipäivän aikana.",
  },
  {
    q: "Paljonko verkkosivut maksavat?",
    a: "Paketit alkavat 139 €/kk tai 1 409 €/vuosi (alv 0 %). Hinta on kiinteä, eikä erillistä aloitusmaksua ole – maksat vain valitsemasi paketin kuukausi- tai vuosimaksun.",
  },
  {
    q: "Mitä eroa on kuukausimaksulla ja vuosimaksulla?",
    a: "Palvelu on sama. Kuukausimaksussa maksat kuukausittain, vuosimaksussa koko vuoden kerralla – ja edullisemmin. Esimerkiksi suosituin pakettimme Peak maksaa vuosimaksuna 2 579 €, kun kuukausimaksulla vuosi maksaa 12 × 269 € = 3 228 € – säästät 20 %.",
  },
  {
    q: "Miten tilaus uusiutuu ja voiko sen perua?",
    a: "Vuosimaksulla hoidamme sivujasi vuoden maksupäivästä alkaen, kuukausimaksulla kuukauden kerrallaan. Tilaus uusiutuu automaattisesti, ja voit perua sen milloin tahansa ennen seuraavan jakson alkua. Aloitusmaksua ei ole.",
  },
  {
    q: "Mitä sivuilleni tapahtuu, jos lopetan?",
    a: "Verkkotunnus on sinun nimissäsi, joten se jää sinulle, ja autamme sen siirrossa. Saat myös toimittamasi tekstit, kuvat ja logot takaisin maksutta. Itse sivusto on meidän tuottamamme, joten se poistetaan käytöstä sopimuksen päättyessä. Säilytämme siitä varmuuskopion 30 päivää, joten voit vielä palata ilman uutta suunnittelua. Jos asiakkuutesi on kestänyt vähintään 12 kuukautta, saat pitää kuvaamamme kuvat ja videot pysyvästi omaan käyttöösi.",
  },
  {
    q: "Pitääkö minun päivittää sivuja itse?",
    a: "Ei tarvitse. Ei hallintapaneeleja, ei salasanoja, ei opeteltavaa – laita viesti tai soita, niin teemme muutoksen, jopa minuuteissa. Olemme tavoitettavissa myös äkillisissä muutoksissa, kuten poikkeavissa aukioloajoissa.",
  },
  {
    q: "Mistä hinta koostuu?",
    a: "Hinta sisältää kaiken, mitä sivustosi tarvitsee: suunnittelun, toteutuksen, verkkotunnuksen, hostingin, ylläpidon, varmuuskopiot ja kaikki muutokset – Peak- ja Maximum-paketeissa myös kuvaukset paikan päällä. Erillistä aloitusmaksua ei ole, koska suunnittelu- ja toteutustyö on jaettu kuukausi- tai vuosimaksuun. Saat yhdeltä kumppanilta sen, mihin tavallisesti tarvittaisiin 4–5 eri toimittajaa.",
  },
  {
    q: "Miksi kuukausihinta eikä kertamaksu?",
    a: "Kertamaksulla tehdyt sivut jäävät usein heti julkaisun jälkeen ilman päivityksiä, ja jokainen muutos maksaa erikseen. Meillä sivut pysyvät ajan tasalla, koska hoidamme niitä jatkuvasti – eikä alussa tarvitse maksaa isoa summaa kerralla. Vuosimaksulla saat lisäksi selvän alennuksen kuukausimaksuun verrattuna.",
  },
  {
    q: "Kuvaatteko myös liiketilamme?",
    a: "Peak- ja Maximum-paketeissa kyllä – ilman lisäkustannuksia. Kuvaamme liiketilasi, palvelusi ja tunnelman paikan päällä projektin alussa ja aina, kun haluat päivittää sivujen kuvia tai videoita (kohtuullisen käytön puitteissa pääkaupunkiseudulla). Base-paketissa käytämme kuvia ja videoita, jotka sinulla on jo esimerkiksi nykyisillä sivuillasi.",
  },
  {
    q: "Hoidatteko verkkotunnuksen?",
    a: "Kyllä. Jos sinulla on jo verkkotunnus ja sivut, rakennamme uudet sivut samaan osoitteeseen vanhojen tilalle. Jos verkkotunnusta ei ole, hankimme sen ja rekisteröimme sen sinun nimiisi – omistat sen aina, mutta hoidamme kaiken teknisen puolestasi. Hosting ja varmuuskopiointi sisältyvät hintaan. Yrityssähköpostia emme tarjoa, mutta ohjaamme lomakkeet ja muut yhteydenotot haluamaasi sähköpostiosoitteeseen.",
  },
  {
    q: "Kauanko sivuston tekeminen kestää?",
    a: "Tyypillinen projekti valmistuu 1–3 viikossa aloituspalaverista julkaisuun. Pienet sivustot valmistuvat nopeimmin, laajemmat kokonaisuudet, kieliversiot ja brändityö vievät hieman enemmän aikaa. Sovimme aikataulun yhdessä heti alussa.",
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
