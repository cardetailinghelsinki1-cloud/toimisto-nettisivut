import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
