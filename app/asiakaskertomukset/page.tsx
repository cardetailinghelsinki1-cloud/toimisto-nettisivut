import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Asiakaskertomukset",
  description: "Referenssiprojektit ja asiakkaiden kokemukset yhteistyöstä Northglass Digitalin kanssa.",
  path: "/asiakaskertomukset",
});

export default function Page() {
  return (
    <section className="container-x flex min-h-dvh flex-col justify-center gap-6">
      <p className="label">03 — Asiakaskertomukset</p>
      <h1 className="display text-[clamp(3rem,10vw,9rem)]">Asiakaskertomukset</h1>
    </section>
  );
}
