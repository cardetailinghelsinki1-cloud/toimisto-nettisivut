/**
 * Tietopankin artikkelit ja sanasto. Lisää uusi artikkeli taulukon alkuun,
 * niin se näkyy listauksessa ensimmäisenä ja saa oman sivunsa osoitteeseen /tietopankki/[slug].
 * Lukuaika lasketaan tekstin pituudesta automaattisesti.
 */

/** Listan kohta: pelkkä teksti tai [lihavoitu alku, loput]. */
export type ListItem = string | [string, string];

export type Block =
  | { t: "p"; text: string }
  | { t: "h2"; text: string }
  | { t: "h3"; text: string }
  | { t: "ul"; items: ListItem[] }
  | { t: "ol"; items: ListItem[] }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "tip"; title: string; text: string }
  | { t: "dodont"; dont: string; doo: string };

export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  category: Category;
  /** Julkaisupäivä muodossa VVVV-KK-PP */
  date: string;
  /** Lyhyt vastaus artikkelin kysymykseen heti alussa */
  short: string;
  body: Block[];
  faq: { q: string; a: string }[];
};

export const categories = ["Hinnat", "Verkkosivut", "Hakukoneet", "Tekoälynäkyvyys", "Sisältö"] as const;
export type Category = (typeof categories)[number];

export const author = {
  name: "Northglass Digital",
  text: "Suunnittelemme, kuvaamme, rakennamme ja hoidamme palveluyritysten verkkosivut pääkaupunkiseudulla. Kirjoitamme tietopankkiin vastauksia kysymyksiin, joita asiakkaamme kysyvät meiltä useimmin.",
};

export const articles: Article[] = [
  {
    slug: "verkkosivujen-hinta",
    title: "Paljonko verkkosivut maksavat palveluyritykselle?",
    excerpt:
      "Kertahinta, kuukausimaksu vai tee se itse? Avaamme, mistä verkkosivujen hinta koostuu ja mitkä kulut jäävät usein huomaamatta.",
    category: "Hinnat",
    date: "2026-12-25",
    short:
      "Hinta riippuu siitä, mitä kaikkea sivuihin kuuluu. Pelkkä sivujen rakentaminen on vain osa kokonaisuutta: tekstit, kuvat, ylläpito, palvelin, verkkotunnus ja muutokset maksavat myös. Vertaa siksi aina kokonaiskustannusta muutaman vuoden ajalta, älä pelkkää aloitushintaa.",
    body: [
      { t: "p", text: "Verkkosivujen hintaa on vaikea verrata, koska tarjoukset sisältävät keskenään aivan eri asioita. Yksi tarjous kattaa pelkän ulkoasun, toinen myös tekstit, kuvat ja vuosien ylläpidon. Tässä artikkelissa käymme läpi, mistä hinta koostuu ja miten vertaat tarjouksia reilusti." },
      { t: "h2", text: "Mistä verkkosivujen hinta koostuu?" },
      { t: "p", text: "Palveluyrityksen sivusto koostuu useammasta osasta. Kaikki eivät näy tarjouksessa omana rivinään, mutta jokainen niistä maksaa jollekulle – joko sinulle rahana tai omana aikanasi." },
      {
        t: "ul",
        items: [
          ["Suunnittelu: ", "ulkoasu, sivujen rakenne ja se, miten kävijä ohjataan ottamaan yhteyttä."],
          ["Toteutus: ", "sivujen rakentaminen niin, että ne toimivat puhelimella, tabletilla ja tietokoneella."],
          ["Tekstit: ", "palveluiden kuvaukset, etusivu ja yhteystiedot. Jos kirjoitat ne itse, maksat omalla ajallasi."],
          ["Kuvat: ", "kuvapankin kuvat, omat kuvat tai valokuvaaja."],
          ["Palvelin ja verkkotunnus: ", "sivujen säilytys verkossa ja oma osoite, kuten yrityksesi.fi."],
          ["Ylläpito: ", "päivitykset, tietoturva, varmuuskopiot ja vikojen korjaus."],
          ["Muutokset: ", "uudet palvelut, hinnat, aukioloajat ja kuvat sivuston julkaisun jälkeen."],
        ],
      },
      { t: "h2", text: "Kertahinta vai kuukausimaksu?" },
      { t: "p", text: "Verkkosivuja myydään yleensä kahdella tavalla. Kertahinnassa maksat sivuston rakentamisesta kerralla, ja ylläpito laskutetaan erikseen tai jää sinun vastuullesi. Kuukausimaksussa sama kokonaisuus maksetaan tasaisina erinä, ja ylläpito sekä muutokset kuuluvat usein hintaan." },
      {
        t: "table",
        head: ["", "Kertahinta", "Kuukausimaksu"],
        rows: [
          ["Maksu alussa", "Suuri", "Pieni tai ei lainkaan"],
          ["Ylläpito ja päivitykset", "Usein erikseen", "Usein mukana"],
          ["Muutokset julkaisun jälkeen", "Laskutetaan tunneittain", "Usein mukana"],
          ["Kulujen ennustettavuus", "Vaihtelee", "Tasainen"],
          ["Sopii, kun", "Haluat omistaa ja hoitaa itse", "Haluat, että joku muu hoitaa"],
        ],
      },
      { t: "p", text: "Kumpikaan malli ei ole automaattisesti edullisempi. Kertahinta näyttää usein pienemmältä, kun vertaat sitä yhden vuoden kuukausimaksuihin, mutta muutokset ja ylläpito tulevat sen päälle. Laske siksi, mitä kokonaisuus maksaa esimerkiksi kolmen vuoden aikana." },
      { t: "h2", text: "Mitkä kulut jäävät usein huomaamatta?" },
      {
        t: "ol",
        items: [
          ["Oma aika. ", "Tekstien kirjoittaminen, kuvien etsiminen ja palaverit vievät yrittäjältä usein enemmän aikaa kuin hän arvioi."],
          ["Pienet muutokset. ", "Jos jokainen hinnan tai aukioloajan päivitys laskutetaan erikseen, vuodessa kertyy yllättävän monta laskua."],
          ["Lisäosat ja lisenssit. ", "Julkaisualustan maksulliset lisäosat, teemat ja varauspalvelut voivat maksaa kuukausittain."],
          ["Tietoturva. ", "Päivittämätön sivusto on alttiimpi murroille, ja korjaaminen maksaa enemmän kuin ennaltaehkäisy."],
          ["Uudistus. ", "Jos sivustoa ei kehitetä, se vanhenee muutamassa vuodessa ja koko työ tehdään uudelleen."],
        ],
      },
      { t: "h2", text: "Miten vertaat tarjouksia?" },
      { t: "p", text: "Pyydä jokaiselta tarjoajalta vastaus samoihin kysymyksiin. Silloin näet, mitä hintaan oikeasti kuuluu." },
      {
        t: "ul",
        items: [
          "Kuuluvatko tekstit ja kuvat hintaan?",
          "Kuka päivittää sivuston ja kuinka nopeasti?",
          "Mitä pieni muutos, kuten uusi palvelu tai hinta, maksaa?",
          "Kuuluvatko palvelin, verkkotunnus ja tietoturva hintaan?",
          "Mitä tapahtuu, jos haluat lopettaa yhteistyön?",
          "Milloin laskutus alkaa?",
        ],
      },
      { t: "h2", text: "Mitä verkkosivut maksavat Northglassilla?" },
      { t: "p", text: "Meillä on kolme pakettia, joissa on yksi kiinteä hinta: Base 159 €/kk, Peak 309 €/kk ja Maximum 519 €/kk (alv 0 %). Vuosimaksulla hinta on edullisempi. Aloitusmaksua ei ole, ja laskutus alkaa vasta, kun olet hyväksynyt sivusi ja ne on julkaistu. Suunnittelu, toteutus, palvelin, ylläpito ja muutokset kuuluvat jokaiseen pakettiin." },
      { t: "tip", title: "Vinkki", text: "Kun vertaat hintoja, laske jokaiselle tarjoukselle kolmen vuoden kokonaishinta: aloitusmaksu, kuukausi- tai vuosimaksut, arvioidut muutokset ja oma aikasi." },
    ],
    faq: [
      { q: "Onko kuukausimaksullinen sivusto kalliimpi kuin kertahintainen?", a: "Ei välttämättä. Kertahintaan lisätään usein ylläpito ja muutokset erikseen. Vertaa kokonaishintaa muutaman vuoden ajalta." },
      { q: "Omistanko sivuston, jos maksan kuukausimaksua?", a: "Se riippuu sopimuksesta. Kysy aina, mitä tapahtuu verkkotunnukselle, teksteille ja kuville, jos yhteistyö päättyy." },
      { q: "Voinko tehdä sivut itse sivustotyökalulla?", a: "Voit. Silloin maksat vähemmän rahaa mutta enemmän omaa aikaa, ja suunnittelu, tekstit sekä hakukonenäkyvyys jäävät sinun vastuullesi." },
    ],
  },
  {
    slug: "miksi-kavija-ei-ota-yhteytta",
    title: "Miksi kävijä ei ota yhteyttä? 7 yleistä syytä palveluyrityksen sivuilla",
    excerpt:
      "Sivuilla käy ihmisiä, mutta puhelin ei soi. Käymme läpi seitsemän yleistä syytä ja kerromme, miten korjaat ne.",
    category: "Verkkosivut",
    date: "2026-12-25",
    short:
      "Kävijä lähtee yleensä siksi, että hän ei heti ymmärrä, mitä tarjoat, ei löydä hintaa tai yhteystietoja, tai sivu toimii huonosti puhelimella. Kun sivu vastaa kolmeen kysymykseen – mitä teet, kenelle ja miten varaan – yhteydenottoja tulee useammin.",
    body: [
      { t: "p", text: "Palveluyrityksen verkkosivujen tärkein tehtävä on saada kävijä soittamaan, varaamaan tai pyytämään tarjousta. Jos se ei toteudu, syy löytyy yleensä muutamasta toistuvasta kohdasta. Alla on seitsemän yleistä syytä ja korjaus jokaiseen." },
      { t: "h2", text: "1. Etusivu ei kerro heti, mitä teet" },
      { t: "p", text: "Kävijä päättää muutamassa sekunnissa, onko hän oikeassa paikassa. Jos etusivun ylin osa on pelkkä iskulause tai kaunis kuva, hän ei vielä tiedä, mitä tarjoat." },
      { t: "dodont", dont: "”Laatua ja intohimoa vuodesta 2010.”", doo: "”Kattoremontit ja peltikatot Espoossa ja Vantaalla. Ilmainen arviointikäynti.”" },
      { t: "h2", text: "2. Yhteystiedot ovat piilossa" },
      { t: "p", text: "Puhelinnumero vain alatunnisteessa tai erillisellä yhteystietosivulla tarkoittaa ylimääräistä etsimistä. Jokainen ylimääräinen askel vähentää yhteydenottoja." },
      { t: "dodont", dont: "Puhelinnumero löytyy vain Yhteystiedot-sivulta.", doo: "Soita- tai varaa-painike näkyy jokaisella sivulla, myös puhelimella." },
      { t: "h2", text: "3. Hintoja ei ole lainkaan" },
      { t: "p", text: "Kaikkea ei voi hinnoitella etukäteen, mutta pelkkä ”pyydä tarjous” saa monen kävijän epäröimään. Suuntaa-antava hinta tai ”alkaen”-hinta kertoo, että olet kävijän budjetissa." },
      { t: "dodont", dont: "”Hinnat sopimuksen mukaan.”", doo: "”Kotisiivous alkaen 45 €/h. Tarkka hinta arviointikäynnin jälkeen.”" },
      { t: "h2", text: "4. Sivu toimii huonosti puhelimella" },
      { t: "p", text: "Suuri osa palveluyritysten kävijöistä tulee puhelimella. Jos teksti on pientä, painikkeet osuvat sormen alle huonosti tai sivu latautuu hitaasti, kävijä palaa hakutuloksiin ja valitsee kilpailijan." },
      { t: "dodont", dont: "Sivu on suunniteltu tietokoneelle ja pienennetty puhelimeen.", doo: "Sivu suunnitellaan ensin puhelimelle, ja jokainen painike on helppo painaa peukalolla." },
      { t: "h2", text: "5. Luottamusta herättävät asiat puuttuvat" },
      { t: "p", text: "Ennen yhteydenottoa kävijä haluaa varmistua, että yritys on oikea ja luotettava. Aidot kuvat tiloista ja tekijöistä, Y-tunnus, toiminta-alue ja asiakkaiden palaute auttavat." },
      { t: "dodont", dont: "Kuvapankin hymyilevä ihminen kuulokkeet päässä.", doo: "Oikea kuva sinusta, tiimistäsi tai työmaalta." },
      { t: "h2", text: "6. Yhteydenottolomake on liian pitkä" },
      { t: "p", text: "Jokainen pakollinen kenttä on syy jättää lomake kesken. Kysy vain se, mitä tarvitset ensimmäiseen vastaukseen." },
      { t: "dodont", dont: "Kaksitoista kenttää, joista yhdeksän on pakollisia.", doo: "Nimi, puhelin tai sähköposti ja lyhyt viesti. Loput kysytään puhelimessa." },
      { t: "h2", text: "7. Sivusto näyttää vanhalta" },
      { t: "p", text: "Vanhentunut ulkoasu, vanhat tarjoukset tai viime vuoden aukioloajat saavat kävijän epäilemään, onko yritys yhä toiminnassa." },
      { t: "dodont", dont: "Etusivulla mainostetaan joulutarjousta, joka päättyi kaksi vuotta sitten.", doo: "Tiedot ovat ajan tasalla, ja joku vastaa niiden päivittämisestä." },
      { t: "h2", text: "Tarkistuslista" },
      {
        t: "ol",
        items: [
          "Etusivun ylin osa kertoo, mitä teet, kenelle ja missä.",
          "Soita- tai varaa-painike näkyy jokaisella sivulla.",
          "Hinnat tai alkaen-hinnat ovat näkyvillä.",
          "Sivu toimii ja latautuu nopeasti puhelimella.",
          "Kuvat ovat aitoja, ja yrityksen tiedot löytyvät helposti.",
          "Lomakkeessa on vain välttämättömät kentät.",
          "Kaikki tiedot ovat ajan tasalla.",
        ],
      },
    ],
    faq: [
      { q: "Kuinka nopeasti muutokset näkyvät yhteydenotoissa?", a: "Se riippuu kävijämääristä. Kun kävijöitä on paljon, eron huomaa usein muutamassa viikossa. Seuraa yhteydenottoja ennen muutosta ja sen jälkeen." },
      { q: "Pitääkö kaikki hinnat näyttää sivuilla?", a: "Ei. Jo suuntaa-antava hinta tai alkaen-hinta auttaa kävijää päättämään, kannattaako ottaa yhteyttä." },
    ],
  },
  {
    slug: "nakyvyys-tekoalyhauissa",
    title: "Näin yrityksesi löytyy, kun asiakas kysyy tekoälyltä",
    excerpt:
      "Yhä useampi kysyy suosituksia ChatGPT:ltä tai Googlen tekoälyvastauksista. Kerromme, miten tekoäly valitsee suosittelemansa yritykset ja mitä voit tehdä.",
    category: "Tekoälynäkyvyys",
    date: "2026-12-25",
    short:
      "Tekoälypalvelut kokoavat vastauksensa verkosta löytyvästä tiedosta. Ne suosittelevat yrityksiä, joista on tarjolla selkeää, johdonmukaista ja ajantasaista tietoa: mitä yritys tekee, missä ja millä hinnalla. Selkeät verkkosivut, Google-yritysprofiili ja samat tiedot kaikkialla ovat paras pohja.",
    body: [
      { t: "p", text: "Kun asiakas kysyy tekoälyltä ”suosittele luotettavaa putkiliikettä Espoossa”, vastaus ei ole mainos vaan yhteenveto tiedosta, jonka tekoäly löytää. Siksi tekoälynäkyvyys rakentuu samoista asioista kuin luottamus muutenkin: selkeästä ja ajantasaisesta tiedosta." },
      { t: "h2", text: "Mistä tekoäly saa tietonsa yrityksistä?" },
      { t: "p", text: "Tekoälypalvelut hakevat ja yhdistelevät tietoa monesta lähteestä. Yleisimpiä ovat:" },
      {
        t: "ul",
        items: [
          ["Yrityksen omat verkkosivut: ", "palvelut, hinnat, toiminta-alue ja yhteystiedot."],
          ["Google-yritysprofiili ja kartat: ", "sijainti, aukioloajat ja arvostelut."],
          ["Hakemistot ja palvelut: ", "esimerkiksi toimialahakemistot ja ajanvarauspalvelut."],
          ["Muut sivustot: ", "artikkelit, keskustelut ja maininnat, joissa yrityksesi nimi esiintyy."],
        ],
      },
      { t: "h2", text: "Mitä tekoäly arvostaa?" },
      { t: "p", text: "Tekoäly ei tiedä, kuka tekee parasta työtä. Se suosittelee yrityksiä, joista se löytää selkeän ja ristiriidattoman kuvan. Käytännössä tämä tarkoittaa kolmea asiaa:" },
      {
        t: "ol",
        items: [
          ["Selkeys. ", "Sivuilla kerrotaan suoraan, mitä teet, kenelle ja millä alueella. Tekoäly ymmärtää lauseen ”Teemme kylpyhuoneremontteja Vantaalla” paremmin kuin iskulauseen."],
          ["Johdonmukaisuus. ", "Nimi, osoite, puhelinnumero ja palvelut ovat samat sivuillasi, Google-profiilissa ja hakemistoissa."],
          ["Ajantasaisuus. ", "Vanhentuneet hinnat tai aukioloajat heikentävät luotettavuutta myös tekoälyn silmissä."],
        ],
      },
      { t: "h2", text: "Mitä voit tehdä jo tänään?" },
      {
        t: "ul",
        items: [
          "Kirjoita jokaisesta palvelusta oma, selkeä kuvaus: mitä se sisältää, kenelle se sopii ja mitä se maksaa.",
          "Lisää sivuille usein kysytyt kysymykset ja vastaa niihin lyhyesti ja suoraan.",
          "Tarkista, että Google-yritysprofiilisi tiedot ovat samat kuin verkkosivuillasi.",
          "Pyydä tyytyväisiä asiakkaita jättämään arvostelu.",
          "Mainitse toiminta-alueesi selvästi, esimerkiksi ”Helsinki, Espoo ja Vantaa”.",
        ],
      },
      { t: "h2", text: "Mitä tekninen puoli vaatii?" },
      { t: "p", text: "Verkkosivuille voi lisätä niin sanottua rakenteista dataa. Se on näkymätön, koneiden luettavaan muotoon kirjoitettu kuvaus yrityksestä: nimi, palvelut, toiminta-alue ja yhteystiedot. Se auttaa hakukoneita ja tekoälyä ymmärtämään sivujesi sisällön oikein. Lisäksi sivujen pitää latautua nopeasti ja olla avoimia hakukoneille." },
      { t: "tip", title: "Kokeile itse", text: "Kysy ChatGPT:ltä tai muulta tekoälypalvelulta suositusta omalle toimialallesi ja alueellesi. Katso, mainitaanko yrityksesi, ja mistä lähteistä vastaus on koottu." },
    ],
    faq: [
      { q: "Voiko tekoälyn suosituksiin ostaa näkyvyyttä?", a: "Tekoälypalveluiden tavallisiin vastauksiin ei voi ostaa paikkaa samalla tavalla kuin hakukonemainontaan. Näkyvyys rakentuu selkeästä ja luotettavasta tiedosta." },
      { q: "Onko tekoälynäkyvyys eri asia kuin hakukoneoptimointi?", a: "Ne menevät pitkälti päällekkäin. Kumpikin perustuu selkeään sisältöön, toimivaan tekniikkaan ja luotettaviin tietoihin. Tekoälynäkyvyydessä korostuvat suorat vastaukset kysymyksiin ja tietojen johdonmukaisuus eri lähteissä." },
    ],
  },
  {
    slug: "google-yritysprofiili",
    title: "Google-yritysprofiili kuntoon: opas paikalliselle palveluyritykselle",
    excerpt:
      "Google-yritysprofiili on usein ensimmäinen asia, jonka asiakas näkee yrityksestäsi. Näin otat sen käyttöön ja pidät sen ajan tasalla.",
    category: "Hakukoneet",
    date: "2026-12-25",
    short:
      "Google-yritysprofiili on ilmainen, ja se näyttää yrityksesi Googlen hauissa ja kartoissa. Vahvista profiili, täytä kaikki tiedot, lisää aitoja kuvia, valitse oikeat palveluluokat ja vastaa arvosteluihin. Pidä tiedot samoina kuin verkkosivuillasi.",
    body: [
      { t: "p", text: "Kun joku hakee ”parturi Kallio” tai ”sähkömies lähellä”, Google näyttää usein ensimmäisenä kartan ja kolme paikallista yritystä. Ne tulevat Google-yritysprofiileista. Profiili on ilmainen ja yksi helpoimmista tavoista näkyä paikallisesti." },
      { t: "h2", text: "Miten otan yritysprofiilin käyttöön?" },
      {
        t: "ol",
        items: [
          ["Etsi yrityksesi Googlesta. ", "Profiili voi olla jo olemassa, jolloin voit ottaa sen hallintaasi."],
          ["Luo tai ota profiili hallintaan ", "Googlen yritysprofiilipalvelussa omalla Google-tililläsi."],
          ["Vahvista omistajuus. ", "Google pyytää vahvistuksen esimerkiksi videolla, puhelimella tai sähköpostilla."],
          ["Täytä perustiedot: ", "nimi, osoite tai toiminta-alue, puhelinnumero, verkkosivut ja aukioloajat."],
        ],
      },
      { t: "h2", text: "Mitkä tiedot ovat tärkeimpiä?" },
      {
        t: "ul",
        items: [
          ["Pääluokka: ", "valitse luokka, joka kuvaa yritystäsi tarkimmin, esimerkiksi ”Kampaamo” eikä pelkkä ”Kauneudenhoito”."],
          ["Lisäluokat ja palvelut: ", "lisää kaikki palvelut, joita tarjoat, mielellään hintoineen."],
          ["Toiminta-alue: ", "jos käyt asiakkaan luona, määritä alueet, joilla toimit."],
          ["Kuvaus: ", "kerro selkeästi, mitä teet ja kenelle. Vältä pelkkiä hakusanalistoja."],
          ["Kuvat: ", "aidot kuvat tiloista, tiimistä ja töistä. Lisää uusia kuvia säännöllisesti."],
        ],
      },
      { t: "h2", text: "Miten hoidan arvosteluja?" },
      { t: "p", text: "Arvostelut vaikuttavat sekä näkyvyyteen että siihen, valitseeko asiakas sinut. Pyydä arvostelua tyytyväisiltä asiakkailta esimerkiksi työn päätteeksi tai viestillä, jossa on suora linkki." },
      { t: "dodont", dont: "Jätät kriittisen arvostelun vastaamatta tai vastaat tunteella.", doo: "Kiität palautteesta, pahoittelet tilannetta ja kerrot, miten asia korjataan." },
      { t: "h2", text: "Kuinka usein profiilia pitää päivittää?" },
      { t: "p", text: "Tarkista tiedot aina, kun jokin muuttuu: aukioloajat, pyhäpäivät, hinnat tai palvelut. Lisää uusia kuvia ja päivityksiä muutaman kerran kuukaudessa, niin profiili pysyy elävänä." },
      { t: "tip", title: "Muista", text: "Yrityksen nimi, osoite ja puhelinnumero kannattaa kirjoittaa täsmälleen samalla tavalla yritysprofiilissa, verkkosivuilla ja hakemistoissa. Se auttaa sekä Googlea että tekoälypalveluita yhdistämään tiedot oikeaan yritykseen." },
    ],
    faq: [
      { q: "Maksaako Google-yritysprofiili jotain?", a: "Ei. Profiili on ilmainen. Googlen mainonta on erillinen, maksullinen palvelu." },
      { q: "Tarvitsenko profiilin, jos minulla ei ole toimitilaa?", a: "Kyllä. Voit piilottaa osoitteen ja määrittää toiminta-alueen, jos käyt asiakkaiden luona." },
      { q: "Voiko huonon arvostelun poistaa?", a: "Vain, jos se rikkoo Googlen sääntöjä, esimerkiksi on asiaton tai ei liity yritykseesi. Muuten paras keino on vastata asiallisesti." },
    ],
  },
  {
    slug: "kuvapankki-vai-omat-kuvat",
    title: "Kuvapankki vai omat kuvat? Mitä palveluyrityksen sivuilla kannattaa käyttää",
    excerpt:
      "Kuvapankin kuva on nopea ja edullinen, mutta kertooko se mitään yrityksestäsi? Vertailimme vaihtoehdot.",
    category: "Sisältö",
    date: "2026-12-25",
    short:
      "Palveluyrityksen sivuilla omat, aidot kuvat ovat lähes aina parempi valinta. Ne näyttävät, millainen yritys, tila ja tiimi oikeasti on, ja rakentavat luottamusta. Kuvapankkia voi käyttää taustoissa ja yleiskuvissa, mutta ei ihmisten tai töiden esittelyyn.",
    body: [
      { t: "p", text: "Palveluyrityksen asiakas ostaa usein ihmisiltä: kampaajalta, remonttimieheltä tai hierojalta. Siksi kuvilla on verkkosivuilla suuri merkitys. Ne vastaavat kysymykseen, jota kävijä ei sano ääneen: millaiseen paikkaan olen tulossa ja keitä siellä on?" },
      { t: "h2", text: "Mitä eroa on kuvapankin ja omien kuvien välillä?" },
      {
        t: "table",
        head: ["", "Kuvapankki", "Omat kuvat"],
        rows: [
          ["Hinta", "Edullinen tai ilmainen", "Kuvaus maksaa aikaa tai rahaa"],
          ["Nopeus", "Heti käytössä", "Vaatii kuvauksen"],
          ["Aitous", "Sama kuva voi olla kilpailijallakin", "Ainutlaatuinen"],
          ["Luottamus", "Kävijä tunnistaa usein kuvapankin", "Näyttää oikean yrityksen ja tiimin"],
          ["Sopii", "Taustoihin ja tunnelmaan", "Ihmisiin, tiloihin ja töihin"],
        ],
      },
      { t: "h2", text: "Milloin kuvapankki toimii?" },
      {
        t: "ul",
        items: [
          "Taustakuvissa ja tekstuureissa, joissa ei esitellä ihmisiä tai töitä.",
          "Artikkeleissa ja blogikirjoituksissa havainnollistamaan aihetta.",
          "Väliaikaisesti, kunnes omat kuvat on otettu.",
        ],
      },
      { t: "h2", text: "Miksi omat kuvat tuovat luottamusta?" },
      { t: "p", text: "Kun kävijä näkee oikean kuvan tilasta, tiimistä tai valmiista työstä, hän pystyy kuvittelemaan itsensä asiakkaaksi. Aidot kuvat myös erottavat sinut kilpailijoista, joiden sivuilla on samoja kuvapankin kuvia." },
      { t: "dodont", dont: "Kuvapankin kuva hymyilevästä kampaajasta, joka ei työskentele liikkeessäsi.", doo: "Kuva sinusta työssäsi omassa liikkeessäsi." },
      { t: "h2", text: "Miten saat onnistuneet omat kuvat?" },
      {
        t: "ol",
        items: [
          ["Siivoa ja valmistele tila. ", "Pieni järjestely ennen kuvausta näkyy kuvissa."],
          ["Hyödynnä luonnonvaloa. ", "Kuvaa päivällä ja ikkunan läheltä."],
          ["Kuvaa ihmisiä työssään. ", "Toiminta kertoo enemmän kuin poseeraus."],
          ["Kuvaa töitä ennen ja jälkeen. ", "Erityisesti remontti-, siivous- ja kauneusalalla."],
          ["Harkitse ammattilaista. ", "Yksi kuvauspäivä riittää usein koko sivuston kuviin."],
        ],
      },
      { t: "tip", title: "Meillä", text: "Kuvaamme tilasi tai palvelusi paikan päällä osana sivustoprojektia, joten sivuillasi on alusta asti aidot kuvat yrityksestäsi." },
    ],
    faq: [
      { q: "Voiko tekoälyllä luotuja kuvia käyttää?", a: "Taustoissa ja kuvituksissa kyllä. Älä kuitenkaan esitä tekoälyllä luotuja ihmisiä tiiminäsi tai asiakkainasi, koska se johtaa kävijää harhaan." },
      { q: "Riittävätkö puhelimella otetut kuvat?", a: "Nykyisillä puhelimilla saa toimivia kuvia, kun valo on riittävä ja kuvat otetaan huolella. Yhtenäinen kuvaustyyli on tärkeämpää kuin kallis kamera." },
    ],
  },
  {
    slug: "milloin-uudistaa-verkkosivut",
    title: "Milloin verkkosivut kannattaa uudistaa? 8 merkkiä",
    excerpt:
      "Vanhat sivut voivat maksaa sinulle asiakkaita huomaamatta. Näistä kahdeksasta merkistä tunnistat, että uudistus on ajankohtainen.",
    category: "Verkkosivut",
    date: "2026-12-25",
    short:
      "Uudistus on ajankohtainen, kun sivut toimivat huonosti puhelimella, latautuvat hitaasti, eivät tuo yhteydenottoja, näyttävät vanhoilta tai niiden päivittäminen on hankalaa. Jos tunnistat kolme tai useamman alla olevista merkeistä, uudistus maksaa todennäköisesti itsensä takaisin.",
    body: [
      { t: "p", text: "Verkkosivut eivät vanhene yhdessä yössä. Siksi niiden ongelmia on helppo olla huomaamatta. Alla on kahdeksan merkkiä, joista tunnistat, että sivusto kaipaa uudistusta." },
      {
        t: "ol",
        items: [
          ["Sivu toimii huonosti puhelimella. ", "Teksti on pientä, kuvat venyvät tai painikkeita on vaikea painaa."],
          ["Sivu latautuu hitaasti. ", "Jos sivun avautuminen kestää, moni kävijä palaa hakutuloksiin."],
          ["Yhteydenottoja ei tule. ", "Sivuilla käy ihmisiä, mutta harva soittaa tai lähettää viestin."],
          ["Ulkoasu näyttää vanhalta. ", "Sivut eivät enää vastaa sitä, millainen yrityksesi on nyt."],
          ["Päivittäminen on hankalaa. ", "Pieni muutos vaatii osaajan, maksaa tai jää tekemättä."],
          ["Tiedot ovat vanhentuneita. ", "Palvelut, hinnat tai tiimi ovat muuttuneet, mutta sivut eivät."],
          ["Sivusto ei löydy hauista. ", "Kilpailijat näkyvät Googlessa ja tekoälyvastauksissa, sinä et."],
          ["Selain varoittaa sivusta. ", "Puuttuva suojaus tai vanhentunut julkaisualusta on myös tietoturvariski."],
        ],
      },
      { t: "h2", text: "Uudistus vai korjaus?" },
      { t: "p", text: "Kaikki ongelmat eivät vaadi kokonaan uutta sivustoa. Vanhentuneet tekstit ja kuvat voi usein päivittää nykyiseen sivustoon. Jos ongelmia on monessa kohdassa, erityisesti puhelinkäytössä, nopeudessa ja päivitettävyydessä, uudistus on yleensä järkevämpi kuin jatkuva paikkailu." },
      { t: "h2", text: "Miten uudistus etenee?" },
      {
        t: "ol",
        items: [
          ["Kartoitus: ", "mikä nykyisissä sivuissa toimii ja mikä ei, ja ketkä asiakkaasi ovat."],
          ["Suunnittelu: ", "sivujen rakenne, tekstit ja ulkoasu."],
          ["Toteutus: ", "sivujen rakentaminen ja testaus eri laitteilla."],
          ["Julkaisu: ", "vanhat osoitteet ohjataan uusille, jotta hakunäkyvyys säilyy."],
        ],
      },
      { t: "tip", title: "Tärkeää", text: "Kun sivusto uudistetaan, vanhat sivuosoitteet kannattaa ohjata vastaaville uusille sivuille. Muuten hakukoneista ja vanhoista linkeistä tulevat kävijät päätyvät virhesivulle." },
    ],
    faq: [
      { q: "Kuinka usein verkkosivut pitää uudistaa?", a: "Kiinteää aikaväliä ei ole. Jos sivustoa päivitetään ja kehitetään jatkuvasti, suurta uudistusta tarvitaan harvemmin." },
      { q: "Menetänkö hakukonenäkyvyyden uudistuksessa?", a: "Et, kun uudistus tehdään huolella: sisältö säilytetään tai parannetaan ja vanhat osoitteet ohjataan uusille sivuille." },
    ],
  },
];

/** Sanasto: lyhyet selitykset verkkosivujen termeille. */
export const glossary: { term: string; def: string }[] = [
  { term: "Analytiikka", def: "Työkalu, joka kertoo, montako kävijää sivuilla käy, mistä he tulevat ja mitä he tekevät sivuilla." },
  { term: "Domain eli verkkotunnus", def: "Sivustosi osoite, esimerkiksi yrityksesi.fi. Verkkotunnus rekisteröidään ja uusitaan vuosittain." },
  { term: "Google-yritysprofiili", def: "Ilmainen yritysesittely, joka näkyy Googlen hauissa ja kartoissa: osoite, aukioloajat, kuvat ja arvostelut." },
  { term: "Hakukoneoptimointi (SEO)", def: "Toimenpiteet, joilla sivusto saadaan näkymään paremmin Googlen tavallisissa hakutuloksissa." },
  { term: "Konversio", def: "Kävijän tekemä toivottu toimenpide, kuten soitto, varaus tai yhteydenottolomakkeen lähettäminen." },
  { term: "Latausnopeus", def: "Aika, jossa sivu avautuu kävijän laitteella. Hidas sivu karkottaa kävijöitä ja heikentää näkyvyyttä hauissa." },
  { term: "Metakuvaus", def: "Lyhyt sivun kuvaus, joka näkyy usein hakutuloksessa otsikon alla." },
  { term: "Palvelin eli hosting", def: "Tietokone, jolla sivustosi tiedostot sijaitsevat ja josta ne näytetään kävijöille ympäri vuorokauden." },
  { term: "Rakenteinen data", def: "Koneiden luettavassa muodossa oleva kuvaus yrityksestä ja sivun sisällöstä. Auttaa hakukoneita ja tekoälyä ymmärtämään sivut oikein." },
  { term: "Responsiivisuus", def: "Sivun kyky mukautua eri näyttöihin, niin että se toimii puhelimella, tabletilla ja tietokoneella." },
  { term: "SSL-varmenne", def: "Suojaus, joka salaa kävijän ja sivuston välisen liikenteen. Näkyy osoitteen alussa https-merkintänä." },
  { term: "Tekoälynäkyvyys", def: "Se, mainitaanko yrityksesi, kun asiakas kysyy suositusta tekoälypalvelulta, kuten ChatGPT:ltä tai Googlen tekoälyvastauksista." },
  { term: "Toimintakehote", def: "Painike tai linkki, joka ohjaa kävijää seuraavaan askeleeseen, esimerkiksi ”Varaa aika” tai ”Pyydä tarjous”." },
  { term: "Ylläpito", def: "Sivuston päivitykset, tietoturva, varmuuskopiot ja vikojen korjaus julkaisun jälkeen." },
];

const wordsIn = (b: Block): string => {
  switch (b.t) {
    case "ul":
    case "ol":
      return b.items.map((i) => (typeof i === "string" ? i : i.join(""))).join(" ");
    case "table":
      return [...b.head, ...b.rows.flat()].join(" ");
    case "tip":
      return `${b.title} ${b.text}`;
    case "dodont":
      return `${b.dont} ${b.doo}`;
    default:
      return b.text;
  }
};

/** Lukuaika minuutteina (noin 180 sanaa minuutissa suomenkielistä tekstiä). */
export function readingMinutes(a: Article) {
  const text = [a.short, ...a.body.map(wordsIn), ...a.faq.map((f) => `${f.q} ${f.a}`)].join(" ");
  return Math.max(2, Math.round(text.split(/\s+/).length / 180));
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}.${m}.${y}`;
}

/** Otsikosta ankkuri sisällysluetteloa varten. */
export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/å/g, "a")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);

/** Lue myös: ensin saman kategorian artikkelit, sitten muut. */
export function relatedArticles(a: Article, n = 3) {
  const others = articles.filter((x) => x.slug !== a.slug);
  return [...others.filter((x) => x.category === a.category), ...others.filter((x) => x.category !== a.category)].slice(0, n);
}
