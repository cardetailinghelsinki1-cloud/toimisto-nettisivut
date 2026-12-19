import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";
import PageHero from "@/components/sections/PageHero";

export const metadata = pageMetadata({
  title: "Tietosuojaseloste",
  description:
    "Northglass Digitalin tietosuojaseloste: mitä henkilötietoja keräämme yhteydenottolomakkeella, mihin niitä käytetään ja mitkä ovat oikeutesi.",
  path: "/tietosuoja",
});

// [TÄYDENNÄ] Tarkista seloste ennen julkaisua, erityisesti kohdat, joissa on [TÄYDENNÄ]-merkintä.
const updated = "19.12.2026";

type Block = { title: string; body: React.ReactNode };

const blocks: Block[] = [
  {
    title: "Rekisterinpitäjä",
    body: (
      <>
        <p>
          {site.name} (Y-tunnus {site.contact.businessId})
          <br />
          [TÄYDENNÄ: postiosoite]
        </p>
        <p>
          Yhteyshenkilö tietosuoja-asioissa: [TÄYDENNÄ: nimi]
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
          <li>nimi ja sähköpostiosoite (pakolliset)</li>
          <li>puhelinnumero ja yrityksen nimi (vapaaehtoiset)</li>
          <li>valitsemasi paketti tai budjetti sekä viestisi sisältö</li>
        </ul>
        <p>
          Jos otat yhteyttä puhelimitse, tekstiviestillä tai sähköpostilla, käsittelemme viestissä antamiasi tietoja samalla
          tavalla. Emme kerää tietoja muista lähteistä.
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
          sopimukseen. Emme käytä tietojasi suoramarkkinointiin ilman suostumustasi, emmekä myy tai luovuta niitä eteenpäin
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
        yhteistyötä ei synny, poistamme tiedot viimeistään [TÄYDENNÄ: esim. 12 kuukauden] kuluttua viimeisestä yhteydenotosta.
        Asiakkuuteen liittyviä tietoja säilytetään asiakkuuden ajan ja sen jälkeen kirjanpitolain edellyttämän ajan.
      </p>
    ),
  },
  {
    title: "Kenelle tietoja luovutetaan",
    body: (
      <>
        <p>
          Emme luovuta tietoja kolmansille osapuolille muuten kuin palveluntarjoajille, jotka käsittelevät tietoja puolestamme ja
          lukuunmme:
        </p>
        <ul>
          <li>Vercel Inc. – verkkosivuston ylläpito (hosting)</li>
          <li>Resend – lomakeviestien välittäminen sähköpostiimme</li>
          <li>Google (Gmail) – sähköpostipalvelu, jossa viestit vastaanotetaan</li>
        </ul>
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
      <p>
        Sivustomme ei käytä seuranta- tai markkinointievästeitä eikä kävijäanalytiikkaa. Fontit ladataan omalta palvelimeltamme,
        joten selaimesi ei ota niiden takia yhteyttä kolmansiin osapuoliin. Palvelimen tekniset lokitiedot (esim. IP-osoite ja
        selaintiedot) voivat tallentua ylläpitäjän järjestelmiin lyhytaikaisesti tietoturvan ja toimivuuden varmistamiseksi. Jos
        otamme analytiikan myöhemmin käyttöön, päivitämme tämän selosteen ja pyydämme tarvittaessa suostumuksesi.
      </p>
    ),
  },
  {
    title: "Tietojen suojaaminen",
    body: (
      <p>
        Sivusto ja lomake käyttävät salattua HTTPS-yhteyttä. Tietoihin on pääsy vain niillä tiimimme jäsenillä, jotka tarvitsevat
        niitä työssään, ja käyttämämme palvelut on suojattu käyttäjätunnuksin ja salasanoin.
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
          Lähetä pyyntösi osoitteeseen <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>, niin vastaamme
          viimeistään kuukauden kuluessa. Jos katsot, että tietojasi käsitellään lainvastaisesti, voit tehdä valituksen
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
      <section aria-label="Selosteen sisältö" className="border-t border-line">
        <div className="container-x py-[var(--section-y)]">
          <ol className="mx-auto grid max-w-4xl gap-14">
            {blocks.map((b, i) => (
              <li key={b.title} className="grid gap-4 md:grid-cols-[4rem_minmax(0,1fr)]">
                <span className="font-mono text-[0.68rem] tracking-[0.16em] text-dim md:pt-2">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h2 className="display text-[clamp(1.8rem,3vw,2.4rem)]">{b.title}</h2>
                  <div className="prose-policy mt-5">{b.body}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
