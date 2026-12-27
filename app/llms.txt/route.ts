import { included, packages, services, site, terms } from "@/lib/site";
import { articles } from "@/lib/articles";

/**
 * llms.txt: tiivis, koneluettava yhteenveto sivustosta tekoälyavustajille (ChatGPT, Perplexity, Claude ym.).
 * Koostetaan samoista tiedoista kuin sivut, joten se pysyy aina ajan tasalla.
 */
export function GET() {
  const url = (p: string) => new URL(p, site.url).toString();
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `- Toiminta-alue: ${site.contact.area}`,
    `- Puhelin: ${site.contact.phone}`,
    `- Sähköposti: ${site.contact.email}`,
    `- Y-tunnus: ${site.contact.businessId}`,
    `- Ehdot: ${terms.join(" · ")}`,
    "",
    "## Sivut",
    `- [Etusivu](${url("/")}): yleiskuva palvelusta`,
    `- [Palvelut ja hinnat](${url("/palvelut")}): palvelut, paketit ja usein kysytyt kysymykset`,
    `- [Tietopankki](${url("/tietopankki")}): artikkelit ja sanasto verkkosivuista, hakukoneista ja tekoälynäkyvyydestä`,
    `- [Meistä](${url("/meista")}): kuka olemme ja miten toimimme`,
    `- [Yhteystiedot](${url("/yhteystiedot")}): tarjouspyyntö`,
    "",
    "## Palvelut",
    ...services.map((s) => `- ${s.title}: ${s.short}`),
    "",
    "## Paketit (hinnat alv 0 %)",
    ...packages.map((p) => `- ${p.name}: ${p.monthly} €/kk tai ${p.yearly} €/vuosi. ${p.summary} Sisältää: ${p.features.join("; ")}.`),
    "",
    "## Kaikissa paketeissa",
    ...included.map((i) => `- ${i.title}: ${i.text}`),
    "",
    "## Artikkelit",
    ...articles.map((a) => `- [${a.title}](${url(`/tietopankki/${a.slug}`)}): ${a.excerpt}`),
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
