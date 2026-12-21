import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Tietoa Northglass Digitalista";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ label: "Meistä", title: "Enemmän kuin nettisivut." });
}
