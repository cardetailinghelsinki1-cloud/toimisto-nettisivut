import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { articles, author, formatDate, getArticle, readingMinutes, relatedArticles, slugify } from "@/lib/articles";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";
import ArticleBody from "@/components/article/ArticleBody";
import ArticleCard from "@/components/article/ArticleCard";
import AnimatedText from "@/components/ui/AnimatedText";
import MagneticButton from "@/components/ui/MagneticButton";
import JsonLd from "@/components/ui/JsonLd";
import RowReveal from "@/components/ui/RowReveal";
import DepthField from "@/components/depth/DepthField";

/** Sisällysluettelo: väliotsikot numeroituina ankkurilinkkeinä. */
function Toc({ toc, className = "" }: { toc: string[]; className?: string }) {
  return (
    <nav aria-label="Sisällys" className={className}>
      <p className="label">Sisällys</p>
      <ol className="mt-5 grid gap-1">
        {toc.map((t, i) => (
          <li key={t}>
            <a
              href={`#${slugify(t)}`}
              className="group flex gap-3 py-1.5 text-[0.93rem] leading-snug text-muted transition-colors hover:text-fg"
            >
              <span aria-hidden className="w-5 shrink-0 font-mono text-[0.72rem] leading-[1.4rem] text-dim group-hover:text-fg">
                {String(i + 1).padStart(2, "0")}
              </span>
              {t.replace(/^\d+\.\s*/, "")}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tietopankki/[slug]">): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  const meta = pageMetadata({ title: a.title, description: a.excerpt, path: `/tietopankki/${a.slug}` });
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: a.date } };
}

export default async function Page({ params }: PageProps<"/tietopankki/[slug]">) {
  const a = getArticle((await params).slug);
  if (!a) notFound();

  const toc = a.body.filter((b) => b.t === "h2").map((b) => b.text);
  if (a.faq.length) toc.push("Usein kysyttyä");
  const minutes = readingMinutes(a);
  const url = `${site.url}/tietopankki/${a.slug}`;


  return (
    <>
      {/* Artikkeleissa ei tähtipölyä, kulkijoita eikä timanttimatkaa – lukeminen edellä. Puhelimella laatikot nousevat kevyesti. */}
      <DepthField mobileOnly extras stars={false}>
      <article>
        {/* Otsikko ja tiedot */}
        <header className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-[20vw] -top-[30vw] h-[70vw] w-[70vw] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.06),transparent_60%)]"
          />
          <div className="container-x relative pb-14 pt-[calc(var(--nav-h)+4.5rem)] md:pb-20 md:pt-[calc(var(--nav-h)+6rem)]">
            <nav aria-label="Murupolku">
              <ol className="label flex flex-wrap items-center gap-3">
                <li>
                  <Link href="/tietopankki" className="transition-colors hover:text-fg">
                    Tietopankki
                  </Link>
                </li>
                <li aria-hidden className="h-px w-6 bg-line-strong" />
                <li className="text-fg">{a.category}</li>
              </ol>
            </nav>
            <AnimatedText
              as="h1"
              variant="mask"
              trigger="load"
              delay={0.1}
              className="display mt-8 max-w-[20ch] text-[clamp(2.6rem,6.6vw,6rem)]"
            >
              {a.title}
            </AnimatedText>
            <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-7 md:flex md:gap-14">
              {[
                ["Kirjoittaja", author.name],
                ["Julkaistu", formatDate(a.date)],
                ["Lukuaika", `${minutes} min`],
                ["Aihe", a.category],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-col-reverse">
                  <dd className="mt-2 text-[1.02rem]">{v}</dd>
                  <dt className="label">{k}</dt>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <div className="container-x grid gap-14 pb-24 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-20 xl:grid-cols-[17rem_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <Toc toc={toc} className="sticky top-28" />
          </aside>

          {/* min-w-0: leveä taulukko ei saa venyttää palstaa (ja koko sivua) puhelimen näyttöä leveämmäksi */}
          <div className="min-w-0 max-w-[44rem]">
            {/* Lyhyt vastaus heti alkuun */}
            <div data-depth className="rounded-[1.75rem] border border-line-strong bg-ink-2 p-7 md:p-9">
              <p className="label text-fg">Lyhyt vastaus</p>
              <p className="mt-4 text-[1.15rem] leading-[1.7] md:text-[1.22rem]">{a.short}</p>
            </div>

            <Toc toc={toc} className="mt-10 rounded-[1.75rem] border border-line p-7 lg:hidden" />

            <div className="mt-16">
              <ArticleBody blocks={a.body} />
            </div>

            {a.faq.length > 0 && (
              <section aria-labelledby={slugify("Usein kysyttyä")} className="mt-20">
                <h2 id={slugify("Usein kysyttyä")} className="display scroll-mt-28 text-[clamp(2rem,3.6vw,2.9rem)]">
                  Usein kysyttyä
                </h2>
                <RowReveal className="mt-8 border-t border-line">
                  {a.faq.map((f) => (
                    <details key={f.q} className="faq-item group border-b border-line">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[1.1rem] [&::-webkit-details-marker]:hidden">
                        <span className="transition-colors group-hover:text-silver">{f.q}</span>
                        <span aria-hidden className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-strong transition-colors group-hover:border-fg">
                          <span className="absolute h-px w-3 bg-fg" />
                          <span className="absolute h-px w-3 rotate-90 bg-fg transition-transform duration-500 group-open:rotate-0" />
                        </span>
                      </summary>
                      <p className="-mt-1 max-w-xl pb-7 leading-relaxed text-muted">{f.a}</p>
                    </details>
                  ))}
                </RowReveal>
              </section>
            )}

            {/* Kirjoittaja */}
            <div data-depth className="mt-20 flex gap-5 border-t border-line pt-8">
              <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-line-strong font-serif text-2xl">
                {author.initials}
              </span>
              <div>
                <p className="label">Kirjoittaja</p>
                <p className="mt-2 text-[1.05rem]">
                  {author.name} <span className="text-dim">· {author.role}</span>
                </p>
                <p className="mt-2 max-w-lg text-[0.95rem] leading-relaxed text-muted">{author.text}</p>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Lue myös */}
      <section aria-labelledby="lue-myos" className="section-y border-t border-line">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="lue-myos" className="display text-[clamp(2.4rem,5vw,4.5rem)]">
              Lue myös
            </h2>
            <Link
              href="/tietopankki#artikkelit"
              className="group inline-flex items-center gap-3 border-b border-line-strong pb-2 text-[0.95rem] transition-colors hover:border-fg"
            >
              Kaikki artikkelit
              <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1">→</span>
            </Link>
          </div>
          <ul className="mt-12 grid gap-4 md:grid-cols-3 md:gap-5">
            {relatedArticles(a).map((r) => (
              <li key={r.slug}>
                <ArticleCard article={r} />
              </li>
            ))}
          </ul>

          {/* Seuraava askel */}
          <div
            data-box
            className="mt-16 grid gap-8 rounded-[1.75rem] border border-line-strong bg-ink-2 p-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-12"
          >
            <div>
              <p className="label">Seuraava askel</p>
              <p className="display mt-4 max-w-[22ch] text-[clamp(2rem,3.6vw,3rem)]">Haluatko, että hoidamme tämän puolestasi?</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <MagneticButton href="/yhteystiedot">Pyydä tarjous</MagneticButton>
              <MagneticButton href="/palvelut#paketit" variant="outline">
                Katso hinnat
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>

      </DepthField>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: a.title,
          description: a.excerpt,
          datePublished: a.date,
          dateModified: a.date,
          inLanguage: "fi",
          mainEntityOfPage: url,
          url,
          author: { "@type": "Person", name: author.name, worksFor: { "@id": `${site.url}/#yritys` } },
          publisher: { "@id": `${site.url}/#yritys` },
          articleSection: a.category,
        }}
      />
      {a.faq.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: a.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }}
        />
      )}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Etusivu", item: site.url },
            { "@type": "ListItem", position: 2, name: "Tietopankki", item: `${site.url}/tietopankki` },
            { "@type": "ListItem", position: 3, name: a.title, item: url },
          ],
        }}
      />
    </>
  );
}
