import { pageMetadata } from "@/lib/metadata";
import { projects } from "@/lib/projects";
import PageHero from "@/components/sections/PageHero";
import ProjectsGrid from "@/components/sections/ProjectsGrid";
import IncludedAll from "@/components/sections/IncludedAll";

export const metadata = pageMetadata({
  title: "Työnäytteet",
  description:
    "Northglass Digitalin konseptityöt eri toimialoille: kahviloille, ravintoloille, kampaamoille, rakennusalalle ja muille palveluyrityksille. Katso, miltä sivustosi voisi näyttää.",
  path: "/tyot",
});

/*
 * Asiakaslogot ja -kertomukset on piilotettu, kunnes oikeita asiakkaita on.
 * Palauta: <LogoMarquee logos={logos} /> heron jälkeen ja
 * <TestimonialsList testimonials={testimonials} index="03" /> projektien jälkeen (lib/testimonials.ts).
 */

export default function Page() {
  return (
    <>
      <PageHero
        index="01"
        label="Työt"
        title="Näin ajattelemme."
        intro="Konsepteja eri toimialoille: miltä palveluyrityksen sivusto voi näyttää, kun se suunnitellaan alusta asti juuri sille. Jokainen niistä on rakennettu samaan tavoitteeseen: että kävijästä tulee asiakas."
      />
      <ProjectsGrid projects={projects} index="02" />
      <IncludedAll />
    </>
  );
}
