import type { MetadataRoute } from "next";
import { footerLinks, site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return footerLinks.map((l) => ({
    url: new URL(l.href, site.url).toString(),
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: l.href === "/" ? 1 : l.href === "/tietosuoja" || l.href === "/sopimusehdot" ? 0.3 : 0.8,
  }));
}
