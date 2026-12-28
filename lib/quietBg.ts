/**
 * "Hiljaiset" osiot: kun [data-quiet-bg]-elementti on näkyvissä, avaruustausta (tähtipöly,
 * kulkijat ja kristallimatka) rauhoittuu ja lopettaa piirtämisen, jotta näytönohjain
 * keskittyy itse sisältöön (esim. sanakirja, työprosessi, työnäytteet, esimerkkisivusto).
 */
type Listener = (quiet: boolean) => void;

const listeners = new Set<Listener>();
const visible = new Set<Element>();
let io: IntersectionObserver | null = null;
let mo: MutationObserver | null = null;
let quiet = false;

const emit = () => {
  const q = visible.size > 0;
  if (q === quiet) return;
  quiet = q;
  listeners.forEach((l) => l(q));
};

const scan = () => {
  if (!io) return;
  document.querySelectorAll("[data-quiet-bg]").forEach((el) => io!.observe(el));
  // Poistuneet elementit (sivunvaihto) eivät saa jäädä pitämään taustaa hiljaisena
  visible.forEach((el) => {
    if (!el.isConnected) visible.delete(el);
  });
  emit();
};

const ensure = () => {
  if (io || typeof window === "undefined") return;
  io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      emit();
    },
    // Hiljaisuus alkaa, kun osio peittää jo reilusti näkymää
    { rootMargin: "-25% 0px -25% 0px" },
  );
  let t = 0;
  mo = new MutationObserver(() => {
    clearTimeout(t);
    t = window.setTimeout(scan, 400);
  });
  mo.observe(document.body, { childList: true, subtree: true });
  scan();
};

export function subscribeQuiet(fn: Listener) {
  ensure();
  listeners.add(fn);
  fn(quiet);
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0) {
      io?.disconnect();
      mo?.disconnect();
      io = null;
      mo = null;
      visible.clear();
      quiet = false;
    }
  };
}
