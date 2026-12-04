import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Palvelut",
  description: "Verkkosivut, brändi, hakukone- ja tekoälyoptimointi, tilakuvaukset ja avaimet käteen -toteutukset. Katso mitä Northglass Digital tekee.",
  path: "/palvelut",
});

export default function Page() {
  return (
    <section className="container-x flex min-h-dvh flex-col justify-center gap-6">
      <p className="label">02 — Palvelut</p>
      <h1 className="display text-[clamp(3rem,10vw,9rem)]">Palvelut</h1>
    </section>
  );
}
