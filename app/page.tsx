import HeroTunnel from "@/components/sections/HeroTunnel";
import ParticleLogoSection from "@/components/sections/ParticleLogoSection";
import { projects } from "@/lib/projects";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Premium-verkkosivut yrityksille",
  description:
    "Northglass Digital tekee elokuvamaisia, nopeita ja hakukoneystävällisiä verkkosivuja suomalaisille yrityksille – brändistä kuvauksiin, avaimet käteen.",
  path: "/",
});

const phrases = [
  {
    title: "Ensivaikutelma ratkaisee.",
    text: "Kävijä päättää sekunneissa, jääkö hän. Teemme sivuista elokuvamaisia, nopeita ja mieleenpainuvia.",
  },
  {
    title: "Design, joka myy.",
    text: "Kaunis ei riitä. Jokainen osio ohjaa kävijää kohti yhteydenottoa, tarjouspyyntöä tai ostosta.",
  },
  {
    title: "Avaimet käteen.",
    text: "Brändistä ja kuvauksista sivuihin ja hakunäkyvyyteen. Sinä keskityt liiketoimintaan – me hoidamme loput.",
  },
];

export default function Home() {
  return (
    <>
      <HeroTunnel
        eyebrow="Northglass Digital — Web-toimisto, Helsinki"
        title={
          <>
            Sivut, jotka <em className="text-shine [background-position:0%_50%]">jäävät mieleen.</em>
          </>
        }
        intro="Suunnittelemme ja rakennamme premium-verkkosivut suomalaisille yrityksille – brändistä kuvauksiin, avaimet käteen."
        phrases={phrases}
        images={{ high: projects.map((p) => p.image), low: projects.map((p) => p.imageSm) }}
      />
      <ParticleLogoSection
        title="Lasinkirkasta suunnittelua pohjoisesta."
        text="Jokainen yksityiskohta on harkittu – typografiasta latausaikaan. Siksi sivumme näyttävät hyvältä ja toimivat vielä paremmin."
      />
    </>
  );
}
