import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Northglass Digital – verkkokumppani palveluyrityksille";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ label: "Verkkokumppani", title: "Sivut, jotka jäävät mieleen." });
}
