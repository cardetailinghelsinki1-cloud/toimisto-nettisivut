export type LegalBlock = { title: string; body: React.ReactNode };

/** Juridisten sivujen (tietosuojaseloste, sopimusehdot) numeroitu leipätekstiosio. */
export default function LegalDocument({ blocks, label, intro }: { blocks: LegalBlock[]; label: string; intro?: React.ReactNode }) {
  return (
    <section aria-label={label} className="border-t border-line">
      <div className="container-x py-[var(--section-y)]">
        {intro && <div className="prose-policy mx-auto mb-16 max-w-4xl md:pl-[5rem]">{intro}</div>}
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
  );
}
