import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Northglass Digital – web-toimisto Helsingistä";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ label: "Web-toimisto", title: "Sivut, jotka jäävät mieleen." });
}
