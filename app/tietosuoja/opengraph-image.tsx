import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Northglass Digitalin tietosuojaseloste";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ label: "Tietosuoja", title: "Tietosuojaseloste." });
}
