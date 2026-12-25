import Link from "next/link";
import { formatDate, readingMinutes, type Article } from "@/lib/articles";

type Props = { article: Article; index?: number; featured?: boolean; headingLevel?: "h2" | "h3" };

/** Artikkelikortti: kategoria, päivämäärä ja lukuaika, otsikko, ingressi ja Lue artikkeli -linkki. Koko kortti on linkki. */
export default function ArticleCard({ article, index, featured, headingLevel = "h3" }: Props) {
  const H = headingLevel;
  return (
    <Link
      href={`/tietopankki/${article.slug}`}
      data-box
      className={`card-lift card-lift-sm group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-ink-2 p-7 hover:border-line-strong hover:bg-ink-3 md:p-9 ${
        featured ? "md:min-h-[26rem]" : "min-h-[22rem]"
      }`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px rounded-[1.75rem] opacity-0 transition-opacity duration-700 group-hover:opacity-100 [background:radial-gradient(600px_circle_at_80%_0%,rgba(255,255,255,0.07),transparent_45%)]"
      />
      <div className="relative flex items-start justify-between gap-6">
        <p className="label leading-relaxed">
          <span className="text-fg">{article.category}</span>
          <br />
          {formatDate(article.date)} · {readingMinutes(article)} min
        </p>
        {index !== undefined && (
          <span aria-hidden className="font-serif text-4xl leading-none text-dim transition-colors duration-500 group-hover:text-fg">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>
      <H
        className={`display relative mt-auto pt-12 ${
          featured ? "max-w-[22ch] text-[clamp(2.2rem,4.4vw,4rem)]" : "text-[clamp(1.75rem,2.6vw,2.3rem)]"
        }`}
      >
        {article.title}
      </H>
      <p className={`relative mt-4 leading-relaxed text-muted ${featured ? "max-w-xl md:text-lg" : ""}`}>{article.excerpt}</p>
      <span className="relative mt-7 inline-flex items-center gap-3 self-start border-b border-line-strong pb-1.5 text-[0.95rem] transition-colors group-hover:border-fg">
        Lue artikkeli
        <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1">→</span>
      </span>
    </Link>
  );
}
