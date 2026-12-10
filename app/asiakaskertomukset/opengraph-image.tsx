import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Northglass Digitalin referenssit ja asiakaskertomukset";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ label: "Asiakaskertomukset", title: "Työ puhuu puolestaan." });
}
