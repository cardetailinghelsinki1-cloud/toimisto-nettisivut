import { slugify, type Block, type ListItem } from "@/lib/articles";

const Item = ({ item }: { item: ListItem }) =>
  typeof item === "string" ? (
    <>{item}</>
  ) : (
    <>
      <strong className="font-medium text-fg">{item[0]}</strong>
      {item[1]}
    </>
  );

/** Artikkelin leipäteksti lohkoista: väliotsikot, listat, taulukot, vinkit ja vältä/tee näin -parit. */
export default function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="article-body">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "h2":
            return (
              <h2
                key={i}
                id={slugify(b.text)}
                className="display mt-16 scroll-mt-28 text-[clamp(2rem,3.6vw,2.9rem)] first:mt-0"
              >
                {b.text}
              </h2>
            );
          case "h3":
            return (
              <h3
                key={i}
                className="mt-10 font-serif text-[1.6rem] leading-tight"
              >
                {b.text}
              </h3>
            );
          case "p":
            return (
              <p
                key={i}
                className="mt-5 text-[1.075rem] leading-[1.75] text-muted"
              >
                {b.text}
              </p>
            );
          case "ul":
          case "ol": {
            const L = b.t;
            return (
              <L key={i} className="mt-6 grid gap-3">
                {b.items.map((it, j) => (
                  <li
                    key={j}
                    className="flex gap-4 text-[1.05rem] leading-[1.7] text-muted"
                  >
                    <span
                      aria-hidden
                      className="mt-[0.05rem] w-6 shrink-0 font-mono text-[0.8rem] leading-[1.9rem] text-dim"
                    >
                      {L === "ol" ? String(j + 1).padStart(2, "0") : "—"}
                    </span>
                    <span>
                      <Item item={it} />
                    </span>
                  </li>
                ))}
              </L>
            );
          }
          case "table":
            return (
              <div key={i}>
                {/* Puhelimella jokainen rivi omana korttinaan */}
                <div className="mt-8 grid gap-3 sm:hidden">
                  {b.rows.map((r, j) => (
                    <div
                      key={j}
                      className="rounded-2xl border border-line bg-ink-2 p-5"
                    >
                      <p className="text-[1.05rem] text-fg">{r[0]}</p>
                      <dl className="mt-3 grid gap-2 border-t border-line pt-3">
                        {r.slice(1).map((c, k) => (
                          <div
                            key={k}
                            className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-4"
                          >
                            <dt className="label pt-0.5">{b.head[k + 1]}</dt>
                            <dd className="text-[0.97rem] text-muted">{c}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ))}
                </div>
                <div
                  className="mt-8 hidden overflow-x-auto rounded-2xl border border-line sm:block"
                  data-lenis-prevent
                >
                  <table className="w-full min-w-[32rem] text-left text-[0.97rem]">
                    <thead>
                      <tr className="border-b border-line-strong bg-ink-2">
                        {b.head.map((h, j) => (
                          <th
                            key={j}
                            scope="col"
                            className="label px-5 py-4 font-normal"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {b.rows.map((r, j) => (
                        <tr
                          key={j}
                          className="border-b border-line last:border-0"
                        >
                          {r.map((c, k) =>
                            k === 0 ? (
                              <th
                                key={k}
                                scope="row"
                                className="px-5 py-4 font-normal text-fg"
                              >
                                {c}
                              </th>
                            ) : (
                              <td key={k} className="px-5 py-4 text-muted">
                                {c}
                              </td>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          case "tip":
            return (
              <aside
                key={i}
                data-depth
                className="mt-10 rounded-2xl border border-line-strong bg-ink-2 p-6 md:p-7"
              >
                <p className="label text-fg">{b.title}</p>
                <p className="mt-3 leading-relaxed text-muted">{b.text}</p>
              </aside>
            );
          case "dodont":
            return (
              <div key={i} data-depth className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-line p-5">
                  <p className="label">✕ Vältä</p>
                  <p className="mt-2.5 leading-relaxed text-dim">{b.dont}</p>
                </div>
                <div className="rounded-2xl border border-line-strong bg-ink-2 p-5">
                  <p className="label text-fg">✓ Tee näin</p>
                  <p className="mt-2.5 leading-relaxed text-fg">{b.doo}</p>
                </div>
              </div>
            );
        }
      })}
    </div>
  );
}
