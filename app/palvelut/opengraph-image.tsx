import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Northglass Digitalin palvelut ja hinnat";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ label: "Palvelut ja hinnat", title: "Kaikki mitä sivusi tarvitsevat." });
}
