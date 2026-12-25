import { included, terms } from "@/lib/site";

/** Kaikkiin paketteihin sisältyvät peruspilarit ja tilauksen ehdot (Tietopankki-sivun lopussa). */
export default function IncludedAll() {
  return (
    <section aria-labelledby="kaikki-mukana-otsikko" className="section-y border-t border-line">
      <div className="container-x">
        <div data-box className="card-lift card-lift-sm rounded-[1.75rem] border border-line bg-ink-2 p-8 hover:border-line-strong md:p-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)]">
            <div>
              <p className="label">Kaikki paketit sisältävät</p>
              <h2 id="kaikki-mukana-otsikko" className="display mt-4 text-[clamp(2.2rem,3.6vw,3.2rem)]">Yksi hinta. Kaikki mukana.</h2>
              <p className="mt-4 max-w-sm leading-relaxed text-muted">
                Me hoidamme sivustosi puolestasi. Sinun tarvitsee vain kertoa, mitä tarvitset.
              </p>
            </div>
            <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
              {included.map((item, i) => (
                <li key={item.title} className="border-t border-line pt-5">
                  <p className="font-mono text-[0.68rem] tracking-[0.16em] text-dim">0{i + 1}</p>
                  <p className="mt-2 text-lg text-fg">{item.title}</p>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <ul aria-label="Tilauksen ehdot" className="mt-10 flex flex-wrap gap-3 border-t border-line pt-8">
            {terms.map((t) => (
              <li key={t} className="flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm">
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" aria-hidden>
                  <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
