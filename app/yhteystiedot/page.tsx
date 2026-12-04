import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Yhteystiedot",
  description: "Ota yhteyttä Northglass Digitaliin ja pyydä tarjous uusista verkkosivuista. Vastaamme yhden arkipäivän sisällä.",
  path: "/yhteystiedot",
});

export default function Page() {
  return (
    <section className="container-x flex min-h-dvh flex-col justify-center gap-6">
      <p className="label">05 — Yhteystiedot</p>
      <h1 className="display text-[clamp(3rem,10vw,9rem)]">Yhteystiedot</h1>
    </section>
  );
}
