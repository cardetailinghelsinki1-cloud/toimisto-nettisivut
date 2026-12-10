import { pageMetadata } from "@/lib/metadata";
import { projects } from "@/lib/projects";
import { testimonials } from "@/lib/testimonials";
import PageHero from "@/components/sections/PageHero";
import ProjectsGrid from "@/components/sections/ProjectsGrid";
import TestimonialsList from "@/components/sections/TestimonialsList";
import LogoMarquee from "@/components/sections/LogoMarquee";

export const metadata = pageMetadata({
  title: "Asiakaskertomukset ja referenssit",
  description:
    "Northglass Digitalin referenssiprojektit ja asiakkaiden kokemukset. Katso, millaisia verkkosivuja teemme ravintoloille, hotelleille, autoliikkeille ja muille yrityksille.",
  path: "/asiakaskertomukset",
});

/** [ESIMERKKI] Asiakaslogojen paikkamerkit – vaihda oikeisiin logoihin (SVG) luvan kanssa. */
const logos = Array.from({ length: 8 }, (_, i) => `[ESIMERKKI] Asiakas ${i + 1}`);

export default function Page() {
  return (
    <>
      <PageHero
        index="01"
        label="Asiakaskertomukset"
        title="Työ puhuu puolestaan."
        intro="Referenssejä, konsepteja ja asiakkaiden omia kokemuksia. Jokainen projekti on suunniteltu juuri kyseisen yrityksen tarpeisiin."
        meta={[["Projekteja", String(projects.length).padStart(2, "0")]]}
      />
      <LogoMarquee logos={logos} />
      <ProjectsGrid projects={projects} index="02" />
      <TestimonialsList testimonials={testimonials} index="03" />
    </>
  );
}
