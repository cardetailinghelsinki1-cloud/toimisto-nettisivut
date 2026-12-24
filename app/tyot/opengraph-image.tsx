import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Northglass Digitalin työnäytteet";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ label: "Työt", title: "Näin ajattelemme." });
}
