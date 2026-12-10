import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Ota yhteyttä Northglass Digitaliin";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ label: "Yhteystiedot", title: "Aloitetaan projektisi." });
}
