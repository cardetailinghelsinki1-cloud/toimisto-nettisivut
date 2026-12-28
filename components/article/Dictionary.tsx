"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { alphabet, glossary, termCategories, termLetter, termSlug, type Term, type TermCategory } from "@/lib/glossary";
import { prefersReducedMotion } from "@/lib/motion";
import { useLenis } from "@/components/providers/SmoothScroll";
import SectionHeader from "@/components/ui/SectionHeader";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term, "fi"));
const byName = new Map(sorted.map((t) => [t.term, t]));
const isDesktop = () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;

/** Korostaa hakusanan osuman tekstissä. */
function Hl({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[0.2em] bg-white/15 px-[0.08em] text-fg">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/** Hakusana-artikkelin sisältö: sanaluokkarivi, määritelmä, esimerkki ja katso myös -linkit. */
function EntryBody({ t, onSelect }: { t: Term; onSelect: (term: string) => void }) {
  return (
    <>
      <p data-e className="font-mono text-[0.78rem] uppercase tracking-[0.18em] text-dim">
        subst. <span aria-hidden>·</span> {t.cat}
        {t.en && (
          <>
            {" "}
            <span aria-hidden>·</span> engl. <span className="normal-case tracking-normal text-muted">{t.en}</span>
          </>
        )}
      </p>
      <p data-e className="mt-6 text-[1.15rem] leading-[1.7] text-fg/90 md:text-[1.25rem]">
        {t.def}
      </p>
      {t.example && (
        <div data-e className="mt-7 border-l border-line-strong pl-5">
          <p className="label">Esimerkki</p>
          <p className="mt-2 font-serif text-[1.35rem] italic leading-snug text-muted">{t.example}</p>
        </div>
      )}
      {t.see && t.see.length > 0 && (
        <div data-e className="mt-8">
          <p className="label">Katso myös</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {t.see
              .filter((s) => byName.has(s))
              .map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => onSelect(s)}
                    className="group inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-[0.9rem] transition-colors duration-300 hover:border-fg hover:bg-white/5"
                  >
                    {s}
                    <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-0.5">
                      →
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}
    </>
  );
}

/** Puhelimen avautuva hakusana listan sisällä: korkeus avautuu pehmeästi. */
function InlineEntry({ t, onSelect }: { t: Term; onSelect: (term: string) => void }) {
  const el = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!el.current || prefersReducedMotion()) return;
    const tl = gsap.timeline();
    tl.fromTo(el.current, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: 0.6, ease: "expo.out" }).from(
      el.current.querySelectorAll("[data-e]"),
      { y: 14, opacity: 0, filter: "blur(6px)", duration: 0.5, stagger: 0.06, ease: "power3.out", clearProps: "all" },
      0.08,
    );
    return () => {
      tl.kill();
    };
  }, []);
  return (
    <div ref={el} className="overflow-hidden lg:hidden">
      <div className="pb-8 pl-1 pt-2">
        <EntryBody t={t} onSelect={onSelect} />
      </div>
    </div>
  );
}

/**
 * Digitaalinen sanakirja: haku, aakkoset, aihesuodattimet ja hakusana-artikkeli.
 * Koneella valittu termi näkyy isona korttina oikealla, puhelimella se avautuu listan sisään.
 */
export default function Dictionary({ index = "03" }: { index?: string }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<TermCategory | "Kaikki">("Kaikki");
  const [selected, setSelected] = useState<string | null>(sorted[0].term);
  const [shuffling, setShuffling] = useState(false);
  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  const query = q.trim();
  const shown = useMemo(
    () =>
      sorted.filter(
        (t) =>
          (cat === "Kaikki" || t.cat === cat) &&
          (!query || [t.term, t.en ?? "", t.def].some((s) => s.toLowerCase().includes(query.toLowerCase()))),
      ),
    [query, cat],
  );
  const groups = useMemo(() => {
    const m = new Map<string, Term[]>();
    shown.forEach((t) => m.set(termLetter(t.term), [...(m.get(termLetter(t.term)) ?? []), t]));
    return [...m.entries()];
  }, [shown]);
  const active = selected ? byName.get(selected) : undefined;
  const pos = active ? sorted.indexOf(active) : -1;

  const scrollTo = useCallback(
    (el: Element | null, offset = -140) => {
      if (!el) return;
      if (lenis) lenis.scrollTo(el as HTMLElement, { offset, duration: 1.1 });
      else el.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [lenis],
  );

  /** Valitse termi (myös katso myös -linkeistä). Puhelimella sama termi sulkeutuu uudelleen painettaessa. */
  const select = useCallback(
    (term: string, fromList = false) => {
      if (fromList && !isDesktop() && term === selected) {
        setSelected(null);
        return;
      }
      setSelected(term);
      const t = byName.get(term);
      if (t && !shown.includes(t)) {
        setQ("");
        setCat("Kaikki");
      }
      if (!fromList) {
        requestAnimationFrame(() => {
          const row = document.getElementById(termSlug(term));
          if (row && !isDesktop()) scrollTo(row, -110);
          else if (row) {
            const r = row.getBoundingClientRect();
            if (r.top < 120 || r.bottom > window.innerHeight - 40) scrollTo(row, -window.innerHeight / 3);
          }
        });
      }
      history.replaceState(null, "", `#${termSlug(term)}`);
    },
    [selected, shown, scrollTo],
  );

  // Syvälinkki: /tietopankki#termi-... avaa termin
  useEffect(() => {
    const h = decodeURIComponent(location.hash.slice(1));
    const t = sorted.find((x) => termSlug(x.term) === h);
    if (t) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- osoitteen ankkuri luetaan vain selaimessa
      setSelected(t.term);
      setTimeout(() => scrollTo(document.getElementById(termSlug(t.term)), -window.innerHeight / 3), 400);
    }
  }, [scrollTo]);

  // Nuolinäppäimet selaavat termejä, kun fokus ei ole hakukentässä
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || !root.current) return;
      const r = root.current.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.5 || r.bottom < window.innerHeight * 0.5) return;
      const i = shown.findIndex((t) => t.term === selected);
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        select(shown[Math.min(shown.length - 1, i + 1)].term);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        select(shown[Math.max(0, i - 1)].term);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shown, selected, select]);

  // Satunnainen termi: arpoo hetken näkyvästi ja pysähtyy yhteen
  const shuffle = () => {
    if (shuffling) return;
    const pool = shown.length > 1 ? shown : sorted;
    if (prefersReducedMotion()) {
      select(pool[Math.floor(Math.random() * pool.length)].term);
      return;
    }
    setShuffling(true);
    let n = 0;
    const steps = 9;
    const tick = () => {
      const t = pool[Math.floor(Math.random() * pool.length)];
      n++;
      if (n >= steps) {
        select(t.term);
        setShuffling(false);
        return;
      }
      setSelected(t.term);
      setTimeout(tick, 45 + n * 18);
    };
    tick();
  };

  // Hakusana-kortin vaihto: otsikon kirjaimet nousevat, muu sisältö terävöityy porrastetusti
  useGSAP(
    () => {
      const c = card.current;
      if (!c || !active || prefersReducedMotion()) return;
      const chars = c.querySelectorAll("[data-ch]");
      const tl = gsap.timeline();
      tl.fromTo(
        chars,
        { yPercent: 105, rotate: 4, opacity: 0 },
        { yPercent: 0, rotate: 0, opacity: 1, duration: shuffling ? 0.25 : 0.7, ease: "expo.out", stagger: shuffling ? 0.004 : 0.018 },
      )
        .fromTo(
          c.querySelectorAll("[data-e]"),
          { y: 16, opacity: 0, filter: "blur(8px)" },
          { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.6, ease: "power3.out", stagger: 0.07, clearProps: "filter" },
          shuffling ? 0 : 0.12,
        )
        .fromTo(c.querySelector("[data-big]"), { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2, ease: "expo.out" }, 0)
        .to(c, { "--gx": `${20 + Math.random() * 60}%`, "--gy": `${Math.random() * 40}%`, duration: 1.4, ease: "power2.out" }, 0);
    },
    { dependencies: [selected], scope: card },
  );

  // Listan rivit nousevat näkyviin rivi kerrallaan, kun ne tulevat näkyviin (IntersectionObserver ei riipu sivun asettelun muutoksista)
  useEffect(() => {
    if (prefersReducedMotion() || !list.current || !("IntersectionObserver" in window)) return;
    const rows = Array.from(list.current.querySelectorAll<HTMLElement>("[data-row]"));
    const pending = rows.filter((r) => r.getBoundingClientRect().top > window.innerHeight * 0.95);
    gsap.set(pending, { opacity: 0, y: 18 });
    let queue: HTMLElement[] = [];
    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          queue.push(e.target as HTMLElement);
        });
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          gsap.to(queue, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.04, clearProps: "transform,opacity" });
          queue = [];
        });
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    pending.forEach((r) => io.observe(r));
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // Haku tai suodatus: näkyvät rivit liukuvat kevyesti paikalleen
  const firstFilter = useRef(true);
  useEffect(() => {
    if (firstFilter.current) {
      firstFilter.current = false;
      return;
    }
    ScrollTrigger.refresh();
    if (prefersReducedMotion() || !list.current) return;
    gsap.fromTo(
      list.current.querySelectorAll("[data-row]"),
      { opacity: 0, x: -10 },
      { opacity: 1, x: 0, duration: 0.45, ease: "power3.out", stagger: { each: 0.012, from: "start" }, clearProps: "all", overwrite: true },
    );
  }, [query, cat]);

  const letters = new Set(groups.map(([l]) => l));
  const counts = Object.fromEntries(termCategories.map((c) => [c, glossary.filter((t) => t.cat === c).length]));

  return (
    <section ref={root} data-quiet-bg id="sanasto" aria-labelledby="sanasto-otsikko" className="section-y scroll-mt-20 border-t border-line">
      <div className="container-x">
        <SectionHeader
          index={index}
          label="Sanakirja"
          id="sanasto-otsikko"
          title="Verkkosivujen sanakirja."
          text={`${glossary.length} termiä selitettynä niin, että ne ymmärtää ilman teknistä taustaa. Hae, selaa aakkosittain tai anna sattuman valita.`}
        />

        {/* Haku ja suodattimet */}
        <div className="mt-14 grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <label className="group relative block">
            <span className="sr-only">Hae termiä</span>
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-0 top-1/2 h-6 w-6 -translate-y-1/2 text-dim transition-colors group-focus-within:text-fg"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Hae termiä, esim. hakukone"
              className="w-full border-b border-line-strong bg-transparent py-4 focus-visible:outline-none pl-10 pr-24 font-serif text-[clamp(1.6rem,3vw,2.4rem)] outline-none transition-colors placeholder:text-dim/70 focus:border-fg [&::-webkit-search-cancel-button]:hidden"
            />
            <span className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 font-mono text-[0.78rem] text-dim" aria-live="polite">
              {shown.length} / {glossary.length}
            </span>
          </label>
          <button
            type="button"
            onClick={shuffle}
            className="group inline-flex items-center gap-3 self-start rounded-full border border-line-strong px-5 py-3 text-[0.95rem] transition-colors hover:border-fg hover:bg-white/5 lg:self-auto"
          >
            <svg aria-hidden viewBox="0 0 24 24" className={`h-5 w-5 transition-transform duration-700 ${shuffling ? "rotate-[360deg]" : "group-hover:rotate-90"}`} fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="4" y="4" width="16" height="16" rx="4" />
              <circle cx="9" cy="9" r="1.2" fill="currentColor" />
              <circle cx="15" cy="15" r="1.2" fill="currentColor" />
              <circle cx="15" cy="9" r="1.2" fill="currentColor" />
              <circle cx="9" cy="15" r="1.2" fill="currentColor" />
            </svg>
            Satunnainen termi
          </button>
        </div>

        <div role="group" aria-label="Suodata aiheen mukaan" className="mt-6 flex flex-wrap gap-2">
          {(["Kaikki", ...termCategories] as const).map((c) => {
            const on = cat === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => setCat(c)}
                className={`rounded-full border px-4 py-2 text-[0.88rem] transition-colors duration-300 ${
                  on ? "border-fg bg-fg text-ink" : "border-line-strong text-muted hover:border-fg hover:text-fg"
                }`}
              >
                {c} <span className={on ? "text-ink/60" : "text-dim"}>{c === "Kaikki" ? glossary.length : counts[c]}</span>
              </button>
            );
          })}
        </div>

        {/* Aakkoset */}
        <nav
          aria-label="Aakkoset"
          className="sticky top-0 z-20 -mx-[var(--gutter,1.25rem)] mt-8 overflow-x-auto border-y border-line bg-ink/80 px-[var(--gutter,1.25rem)] backdrop-blur-xl [scrollbar-width:none] lg:mx-0 lg:rounded-full lg:border lg:px-3"
          data-lenis-prevent
        >
          <ul className="flex min-w-max items-center justify-between gap-0.5 py-2">
            {alphabet.map((l) => {
              const has = letters.has(l);
              const cur = active && termLetter(active.term) === l;
              return (
                <li key={l}>
                  <button
                    type="button"
                    disabled={!has}
                    aria-label={has ? `Kirjain ${l}` : `Ei termejä kirjaimella ${l}`}
                    onClick={() => scrollTo(document.getElementById(`kirjain-${l}`), -90)}
                    className={`grid h-9 w-9 place-items-center rounded-full font-mono text-[0.82rem] transition-all duration-300 ${
                      cur ? "bg-fg text-ink" : has ? "text-fg hover:bg-white/10" : "cursor-default text-dim/40"
                    }`}
                  >
                    {l}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          {/* Termilista */}
          <div ref={list}>
            {groups.length === 0 && (
              <p className="py-16 text-lg text-muted">
                Hakusanalla ”{query}” ei löytynyt termiä. Kysy meiltä suoraan – selitämme mielellämme.
              </p>
            )}
            {groups.map(([letter, terms]) => (
              <div key={letter} id={`kirjain-${letter}`} className="scroll-mt-24 border-t border-line first:border-t-0">
                <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-2 md:grid-cols-[5rem_minmax(0,1fr)]">
                  <p aria-hidden data-row className="pt-4 font-serif text-[3.2rem] leading-none text-dim md:text-[4.2rem]">
                    {letter}
                  </p>
                  <ul className="py-2">
                    {terms.map((t) => {
                      const on = t.term === selected;
                      return (
                        <li key={t.term} id={termSlug(t.term)} data-row className="scroll-mt-28 border-b border-line last:border-b-0">
                          <button
                            type="button"
                            aria-expanded={on}
                            onClick={() => select(t.term, true)}
                            className={`group flex w-full items-center gap-4 py-4 text-left transition-colors duration-300 ${on ? "text-fg" : "text-muted hover:text-fg"}`}
                          >
                            <span
                              aria-hidden
                              className={`h-px shrink-0 bg-fg transition-all duration-500 ease-[var(--ease-out-expo)] ${on ? "w-6" : "w-0 group-hover:w-3"}`}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block font-serif text-[1.55rem] leading-tight md:text-[1.75rem]">
                                <Hl text={t.term} q={query} />
                              </span>
                              {t.en && (
                                <span className="mt-1 block truncate font-mono text-[0.72rem] uppercase tracking-[0.14em] text-dim">
                                  <Hl text={t.en} q={query} />
                                </span>
                              )}
                            </span>
                            <span className="hidden shrink-0 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-dim sm:block">{t.cat}</span>
                            <span
                              aria-hidden
                              className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors duration-300 lg:hidden ${on ? "border-fg" : "border-line-strong"}`}
                            >
                              <span className="absolute h-px w-3 bg-fg" />
                              <span className={`absolute h-px w-3 bg-fg transition-transform duration-500 ${on ? "rotate-0" : "rotate-90"}`} />
                            </span>
                          </button>
                          {on && <InlineEntry key={t.term} t={t} onSelect={(s) => select(s)} />}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* Hakusana-kortti (kone) */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <div
                ref={card}
                aria-live="polite"
                className="relative min-h-[34rem] overflow-hidden rounded-[2rem] border border-line-strong bg-ink-2 p-10 [--gx:70%] [--gy:10%] xl:p-12"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 [background:radial-gradient(520px_circle_at_var(--gx)_var(--gy),rgba(255,255,255,0.09),transparent_60%)]"
                />
                <div aria-hidden className="hero-lines pointer-events-none absolute inset-0 opacity-25" />
                {active && (
                  <>
                    <span
                      aria-hidden
                      data-big
                      className="pointer-events-none absolute -bottom-16 -right-6 select-none font-serif text-[22rem] leading-none text-white/[0.035]"
                    >
                      {termLetter(active.term)}
                    </span>
                    <div className="relative">
                      <div className="flex items-center justify-between">
                        <p className="label">
                          Hakusana <span className="text-fg">{String(pos + 1).padStart(2, "0")}</span> / {sorted.length}
                        </p>
                        <div className="flex gap-2">
                          {[
                            { d: -1, label: "Edellinen termi", icon: "←" },
                            { d: 1, label: "Seuraava termi", icon: "→" },
                          ].map((b) => {
                            const i = shown.findIndex((t) => t.term === selected);
                            const target = shown[i + b.d];
                            return (
                              <button
                                key={b.d}
                                type="button"
                                disabled={!target}
                                aria-label={b.label}
                                onClick={() => target && select(target.term)}
                                className="grid h-10 w-10 place-items-center rounded-full border border-line-strong transition-colors hover:border-fg hover:bg-white/5 disabled:opacity-30"
                              >
                                {b.icon}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <h3
                        className={`display mt-10 pb-[0.12em] ${
                          active.term.length > 16 ? "text-[clamp(2.4rem,3.4vw,3.6rem)]" : "text-[clamp(2.8rem,4.6vw,5rem)]"
                        }`}
                        aria-label={active.term}
                      >
                        {/* Sanat pysyvät ehjinä; kirjaimet nousevat maskin takaa yksitellen */}
                        {active.term.split(" ").map((w, wi) => (
                          <span key={`${active.term}-${wi}`} aria-hidden className="mr-[0.22em] inline-block overflow-hidden whitespace-nowrap align-bottom last:mr-0">
                            {[...w].map((ch, i) => (
                              <span key={i} data-ch className="inline-block">
                                {ch}
                              </span>
                            ))}
                          </span>
                        ))}
                      </h3>
                      <div className="mt-6 h-px w-full bg-line-strong" data-e />
                      <div className="mt-6">
                        <EntryBody t={active} onSelect={(s) => select(s)} />
                      </div>
                    </div>
                  </>
                )}
                {!active && <p className="relative text-muted">Valitse termi listasta.</p>}
              </div>
              <p className="mt-4 text-center font-mono text-[0.7rem] uppercase tracking-[0.16em] text-dim">
                Selaa nuolinäppäimillä ← →
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
