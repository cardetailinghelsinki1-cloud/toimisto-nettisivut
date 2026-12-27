import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Tietoturvaotsakkeet kaikille sivuille: estävät sivun upottamisen vieraaseen sivustoon (clickjacking),
  // tiedostotyyppien arvailun ja tarpeettomat laiteoikeudet, ja pakottavat suojatun yhteyden.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self' mailto:; object-src 'none'; upgrade-insecure-requests" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        ],
      },
    ];
  },
  // Vanha vercel.app-osoite ohjataan pysyvästi omaan verkkotunnukseen.
  async redirects() {
    return [
      { source: "/asiakaskertomukset", destination: "/tietopankki#tyonaytteet", permanent: true },
      // Työt-sivu korvattiin Tietopankilla; työnäytteet ovat sen lopussa.
      { source: "/tyot", destination: "/tietopankki#tyonaytteet", permanent: true },
      {
        source: "/:path*",
        has: [{ type: "host", value: "toimisto-nettisivut.vercel.app" }],
        destination: "https://northglassdigital.fi/:path*",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
