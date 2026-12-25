import { articles, getArticle } from "@/lib/articles";
import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Northglass Digitalin tietopankin artikkeli";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArticle((await params).slug);
  return renderOg({ label: a ? `Tietopankki · ${a.category}` : "Tietopankki", title: a?.title ?? "Tietopankki" });
}
