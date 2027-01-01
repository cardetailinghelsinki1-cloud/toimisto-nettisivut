import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";
import PageHero from "@/components/sections/PageHero";
import LegalDocument, { type LegalBlock } from "@/components/sections/LegalDocument";

export const metadata = pageMetadata({
  title: "Tietosuojaseloste",
  description:
    "Northglass Digitalin tietosuojaseloste: mitä henkilötietoja keräämme yhteydenottolomakkeella, mihin niitä käytetään ja mitkä ovat oikeutesi.",
  path: "/tietosuoja",
});

const updated = "29.12.2026";

const blocks: LegalBlock[] = [
  {
    title: "Rekisterinpitäjä",
    body: (
      <>
        <p>
          {site.name} (Y-tunnus {site.contact.businessId})
          <br />
          Laajasalonkaari 29A, 00840 Helsinki
        </p>
        <p>
          Yhteyshenkilö tietosuoja-asioissa: Hermanni Karvinen
          <br />
          Sähköposti: <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
          <br />
          Puhelin: <a href={site.contact.phoneHref}>{site.contact.phone}</a>
        </p>
      </>
    ),
  },
  {
    title: "Mitä tietoja keräämme",
    body: (
      <>
        <p>Kun lähetät tarjouspyynnön tai yhteydenoton lomakkeella, keräämme antamasi tiedot:</p>
        <ul>
          <li>nimi, sähköpostiosoite ja puhelinnumero (pakolliset)</li>
          <li>yrityksen nimi (vapaaehtoinen)</li>
          <li>yrityksesi nykyisten verkkosivujen osoite (tai tieto, ettei sivuja ole)</li>
          <li>valitsemasi paketti sekä viestisi sisältö</li>
        </ul>
        <p>
          Jos otat yhteyttä puhelimitse, tekstiviestillä tai sähköpostilla, käsittelemme viestissä antamiasi tietoja samalla
          tavalla.
        </p>
        <p>Jos yrityksesi on asiakkaamme, käsittelemme lisäksi asiakkuuden hoitamiseen tarvittavia tietoja:</p>
        <ul>
          <li>yhteyshenkilöiden nimet, tehtävänimikkeet, puhelinnumerot ja sähköpostiosoitteet</li>
          <li>laskutustiedot, sopimus- ja tilaustiedot sekä maksutiedot</li>
          <li>kanssamme käydyn viestinnän sekä muutos- ja tukipyynnöt</li>
          <li>
            kuvauksissa kuviin ja videoihin tallentuvat henkilöt, kuten asiakkaan henkilökunta, sovitusti ja asiakkaan huolehtiessa
            kuvattavien luvista
          </li>
        </ul>
        <p>
          Ennen sopimuksen tekemistä voimme tarkistaa yrityksen luottotiedot luottotietopalvelusta. Muista lähteistä emme kerää
          tietoja.
        </p>
      </>
    ),
  },
  {
    title: "Mihin tietoja käytetään ja millä perusteella",
    body: (
      <>
        <p>Käytämme tietoja ainoastaan:</p>
        <ul>
          <li>yhteydenottoosi vastaamiseen ja tarjouksen laatimiseen</li>
          <li>asiakassuhteen hoitamiseen, jos päädymme yhteistyöhön</li>
        </ul>
        <p>
          Käsittelyn perusteena on toimenpiteet sopimuksen tekemiseksi pyynnöstäsi (EU:n yleinen tietosuoja-asetus, art. 6.1 b)
          sekä oikeutettu etumme vastata meille lähetettyihin viesteihin (art. 6.1 f). Asiakkuuden aikana käsittely perustuu
          sopimukseen. Laskutus ja kirjanpito perustuvat lakisääteiseen velvoitteeseemme (art. 6.1 c), ja luottotietojen tarkistus
          oikeutettuun etuumme arvioida sopimuksen riskejä. Emme käytä tietojasi suoramarkkinointiin ilman suostumustasi, emmekä myy tai luovuta niitä eteenpäin
          markkinointitarkoituksiin.
        </p>
      </>
    ),
  },
  {
    title: "Kuinka kauan tietoja säilytetään",
    body: (
      <p>
        Säilytämme yhteydenottojen tietoja niin kauan kuin niitä tarvitaan tarjouksen ja mahdollisen yhteistyön hoitamiseen. Jos
        yhteistyötä ei synny, poistamme tiedot viimeistään 12 kuukauden kuluttua viimeisestä yhteydenotosta.
        Asiakkuuteen liittyviä tietoja säilytetään asiakkuuden ajan ja enintään 12 kuukautta sen päättymisen jälkeen.
        Kirjanpitoaineistoa säilytetään kirjanpitolain mukaisesti: tositteet ja laskut kuusi vuotta ja tilinpäätös kymmenen vuotta
        tilikauden päättymisestä. Kuvauksissa syntyneitä kuvia ja videoita säilytetään niin kauan kuin niitä käytetään
        sopimusehtojen mukaisesti, ja kuva poistetaan pyynnöstä, jos siinä esiintyvä henkilö sitä vaatii. Tarpeettomat tiedot
        poistetaan tai anonymisoidaan.
      </p>
    ),
  },
  {
    title: "Kenelle tietoja luovutetaan",
    body: (
      <>
        <p>
          Emme luovuta tietoja kolmansille osapuolille muuten kuin tässä kohdassa kerrotulla tavalla. Nämä palveluntarjoajat
          käsittelevät tietoja puolestamme ja lukuunmme:
        </p>
        <ul>
          <li>Vercel Inc. – verkkosivuston ylläpito (hosting), evästeetön kävijäanalytiikka ja nopeusmittaus</li>
          <li>Resend, Inc. – lomakeviestien välittäminen sähköpostiimme</li>
          <li>Google (Google Workspace) – yrityksemme sähköpostipalvelu, jossa lomakeviestit ja sähköpostit vastaanotetaan</li>
          <li>laskutus- ja kirjanpitopalvelujen tarjoajat – asiakkaiden laskutus ja kirjanpito</li>
        </ul>
        <p>
          Käytämme työssämme Anthropicin Claude-tekoälytyökalua esimerkiksi viestien ja tarjousten laatimiseen sekä sivustojen
          rakentamiseen ja ylläpitoon. Sille voi päätyä yhteystietojasi ja viestiesi sisältöä. ETA-alueella palvelun tarjoaa Anthropic
          Ireland, Limited, joka käsittelee tietoja omien ehtojensa ja{" "}
          <a href="https://www.anthropic.com/legal/privacy" rel="noopener noreferrer" target="_blank">
            tietosuojakäytäntönsä
          </a>{" "}
          mukaisesti ja siirtää niitä myös Yhdysvaltoihin.
        </p>
        <p>Lisäksi voimme luovuttaa tietoja viranomaisille, kun laki sitä edellyttää.</p>
        <p>
          Osa palveluntarjoajista sijaitsee Yhdysvalloissa. Tällöin siirrot perustuvat EU:n ja Yhdysvaltojen väliseen
          tietosuojakehykseen (Data Privacy Framework) tai Euroopan komission hyväksymiin vakiosopimuslausekkeisiin.
        </p>
      </>
    ),
  },
  {
    title: "Evästeet ja analytiikka",
    body: (
      <>
        <p>
          Sivustomme ei käytä evästeitä eikä markkinointi- tai mainosseurantaa. Fontit ladataan omalta palvelimeltamme, joten
          selaimesi ei ota niiden takia yhteyttä kolmansiin osapuoliin.
        </p>
        <p>
          Käytämme evästeetöntä kävijäanalytiikkaa (Vercel Web Analytics), jotta näemme, kuinka paljon sivustolla käydään, mitkä sivut
          kiinnostavat ja mistä kävijät tulevat. Analytiikka ei tallenna laitteellesi mitään eikä tunnista sinua: kävijät lasketaan
          nimettömänä tunnisteella, joka muodostetaan pyynnön tiedoista ja nollautuu vuorokauden välein, joten käyntejäsi ei voi
          yhdistää eri päivinä tai eri sivustoilla. Näemme vain koostettuja tilastoja, kuten sivulatausten määrän, sivut,
          viittaavan sivuston sekä maan, laitetyypin, selaimen ja käyttöjärjestelmän. Palvelun tarjoaa Vercel Inc., ja tietoja voidaan
          käsitellä myös EU:n ja ETA:n ulkopuolella Euroopan komission hyväksymien suojatoimien, kuten vakiosopimuslausekkeiden,
          perusteella. Käsittely perustuu oikeutettuun etuumme kehittää sivustoa.
        </p>
        <p>
          Lisäksi laskemme nimettömästi, kuinka usein yhteydenottopainikkeita, puhelinnumeroa ja sähköpostiosoitetta painetaan ja
          kuinka moni lähettää yhteydenottolomakkeen. Näihin tapahtumiin tallentuu vain sivu, painikkeen teksti ja valittu paketti,
          ei koskaan lomakkeeseen kirjoittamiasi tietoja.
        </p>
        <p>
          Seuraamme sivuston nopeutta evästeettömällä Vercel Speed Insights -palvelulla. Se mittaa, kuinka nopeasti sivut latautuvat
          ja reagoivat, ja tallentaa mittaukset nimettöminä yhdessä sivun osoitteen, laitetyypin, selaimen ja maan kanssa. Palvelu ei
          tallenna laitteellesi mitään eikä tunnista sinua. Palvelun tarjoaa Vercel Inc. samoin edellytyksin kuin kävijäanalytiikan.
        </p>
        <p>
          Kun lähetät yhteydenottolomakkeen, nimesi ja sähköpostiosoitteesi tallentuvat hetkeksi selaimesi istuntomuistiin
          (sessionStorage), jotta kiitossivu voi puhutella sinua nimellä. Tieto ei ole eväste, sitä ei lähetetä minnekään, ja selain
          poistaa sen itse, kun suljet välilehden.
        </p>
        <p>
          Palvelimen tekniset lokitiedot (esim. IP-osoite ja selaintiedot) voivat tallentua ylläpitäjän järjestelmiin lyhytaikaisesti
          tietoturvan ja toimivuuden varmistamiseksi. Jos otamme käyttöön evästeitä käyttäviä palveluja, päivitämme tämän selosteen
          ja pyydämme ensin suostumuksesi.
        </p>
      </>
    ),
  },
  {
    title: "Tietojen suojaaminen",
    body: (
      <p>
        Sivusto ja lomake käyttävät salattua HTTPS-yhteyttä. Tietoihin on pääsy vain niillä, jotka tarvitsevat niitä työssään, ja
        käyttämämme palvelut on suojattu henkilökohtaisin käyttäjätunnuksin ja salasanoin.
      </p>
    ),
  },
  {
    title: "Sinun oikeutesi",
    body: (
      <>
        <p>Sinulla on oikeus:</p>
        <ul>
          <li>tarkastaa, mitä tietoja sinusta on tallennettu</li>
          <li>pyytää virheellisten tietojen korjaamista</li>
          <li>pyytää tietojesi poistamista tai käsittelyn rajoittamista</li>
          <li>vastustaa oikeutettuun etuun perustuvaa käsittelyä</li>
          <li>saada antamasi tiedot koneluettavassa muodossa (siirto-oikeus)</li>
        </ul>
        <p>
          Lähetä pyyntösi osoitteeseen <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>, niin käsittelemme sen
          ilman aiheetonta viivytystä. Jos katsot, että tietojasi käsitellään lainvastaisesti, voit tehdä valituksen
          tietosuojavaltuutetun toimistolle (
          <a href="https://tietosuoja.fi" rel="noopener noreferrer" target="_blank">
            tietosuoja.fi
          </a>
          ).
        </p>
      </>
    ),
  },
  {
    title: "Muutokset selosteeseen",
    body: (
      <p>
        Päivitämme selostetta, jos tietojen käsittely muuttuu. Voimassa oleva versio on aina luettavissa tällä sivulla. Kysyttävää?{" "}
        <Link href="/yhteystiedot">Ota yhteyttä</Link>.
      </p>
    ),
  },
];

export default function Page() {
  return (
    <>
      <PageHero
        index="01"
        label="Tietosuoja"
        title="Tietosuojaseloste."
        intro="Kerromme avoimesti, mitä tietoja keräämme, mihin niitä käytämme ja miten voit hallita omia tietojasi."
        meta={[["Päivitetty", updated]]}
      />
      <LegalDocument blocks={blocks} label="Selosteen sisältö" />
    </>
  );
}
