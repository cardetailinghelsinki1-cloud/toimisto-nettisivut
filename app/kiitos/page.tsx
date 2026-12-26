import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import ThankYou from "@/components/sections/ThankYou";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Kiitos yhteydenotosta",
    description: "Viestisi on perillä. Näin projektisi etenee seuraavaksi.",
    path: "/kiitos",
  }),
  // Kiitossivu on vain lomakkeen lähettäneille: ei hakutuloksiin
  robots: { index: false, follow: true },
};

export default function Page() {
  return <ThankYou />;
}
