import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";
import DepthField from "@/components/depth/DepthField";
import CrystalJourney from "@/components/depth/CrystalJourney";
import PageHero from "@/components/sections/PageHero";
import ContactForm from "@/components/sections/ContactForm";

export const metadata = pageMetadata({
  title: "Yhteystiedot – pyydä tarjous",
  description:
    "Ota yhteyttä Northglass Digitaliin ja pyydä tarjous uusista verkkosivuista. Vastaamme yhden arkipäivän sisällä. Puhelin +358 44 2300456.",
  path: "/yhteystiedot",
});

export default function Page() {
  return (
    <>
      <PageHero
        index="01"
        label="Yhteystiedot"
        title="Aloitetaan projektisi."
        intro="Kerro lyhyesti, mitä tarvitset. Palaamme yhden arkipäivän sisällä ja ehdotamme sopivinta ratkaisua – ilman sitoumuksia."
      />
      <DepthField extras density={2.4}>
      <CrystalJourney dim={0.5}>
      <section aria-labelledby="lomake-otsikko" className="section-y pt-0">
        <div className="container-x grid gap-16 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="lomake-otsikko" className="display text-[clamp(2.4rem,4vw,3.6rem)]">Pyydä tarjous</h2>
            <p className="mt-5 max-w-sm leading-relaxed text-muted">Kerro lomakkeella yrityksestäsi ja siitä, mitä tarvitset, tai soita suoraan. Palaamme asiaan yhden arkipäivän sisällä. Aloitusmaksua ei ole, ja laskutus alkaa vasta, kun sivusi on julkaistu.</p>
            <dl className="mt-12 grid gap-8">
              <div>
                <dt className="label">Soita meille</dt>
                <dd className="mt-2 text-2xl"><a href={site.contact.phoneHref} className="hover:underline underline-offset-4">{site.contact.phone}</a></dd>
              </div>
              <div>
                <dt className="label">Sähköposti</dt>
                <dd className="mt-2 break-all text-xl"><a href={`mailto:${site.contact.email}`} className="hover:underline underline-offset-4">{site.contact.email}</a></dd>
              </div>
              <div>
                <dt className="label">Toiminta-alue</dt>
                <dd className="mt-2 text-lg text-muted">{site.contact.area}</dd>
              </div>
              <div>
                <dt className="label">Vastausaika</dt>
                <dd className="mt-2 text-lg text-muted">Arkipäivisin 24 h sisällä</dd>
              </div>
            </dl>
          </aside>
          <div data-box className="rounded-[1.75rem] border border-line bg-ink-2 p-7 md:p-12">
            <ContactForm />
          </div>
        </div>
      </section>
      </CrystalJourney>
      </DepthField>
    </>
  );
}
