import type { MetadataRoute } from "next";
import { footerLinks, site } from "@/lib/site";
import { articles } from "@/lib/articles";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = footerLinks.map((l) => ({
    url: new URL(l.href, site.url).toString(),
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: l.href === "/" ? 1 : l.href === "/tietosuoja" || l.href === "/sopimusehdot" ? 0.3 : 0.8,
  }));
  const posts: MetadataRoute.Sitemap = articles.map((a) => ({
    url: new URL(`/tietopankki/${a.slug}`, site.url).toString(),
    lastModified: new Date(a.date),
    changeFrequency: "monthly",
    priority: 0.6,
  }));
  return [...pages, ...posts];
}
