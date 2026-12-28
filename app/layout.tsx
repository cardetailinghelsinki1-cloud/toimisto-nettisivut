import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import SmoothScroll from "@/components/providers/SmoothScroll";
import BoxReveal from "@/components/providers/BoxReveal";
import { Analytics } from "@vercel/analytics/next";
import Grain from "@/components/ui/Grain";
import Navbar from "@/components/layout/Navbar";
import TabBar from "@/components/layout/TabBar";
import Preloader from "@/components/layout/Preloader";
import Diag from "@/components/diag/Diag";
import { diagInitScript } from "@/lib/diag";
import ContactFooter from "@/components/sections/ContactFooter";
import JsonLd from "@/components/ui/JsonLd";
import { services } from "@/lib/site";

// Ääkköset kuuluvat latin-osajoukkoon: esiladataan vain se (latin-ext ladataan tarvittaessa).
// Mono-fonttia käytetään vain pienissä otsakkeissa, joten sitä ei esiladata.
const serif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});
const sans = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  display: "swap",
});
const mono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} – verkkosivut palveluyrityksille`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    siteName: site.name,
    locale: site.locale,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050506",
  colorScheme: "dark",
  // Alapalkki voi huomioida iPhonen kotipalkin alueen
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fi" suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      {/* Puhelimella alapalkille tilaa sivun loppuun */}
      <body className="min-h-dvh max-lg:pb-[calc(4.6rem+max(0.6rem,env(safe-area-inset-bottom)))]">
        <a
          href="#sisalto"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-fg focus:px-5 focus:py-3 focus:text-ink"
        >
          Siirry sisältöön
        </a>
        <noscript>
          <style>{`#lataus{display:none}`}</style>
        </noscript>
        {/* Sivun päivitys (refresh): latausanimaatio ohitetaan. Ajetaan ennen ensimmäistä piirtoa, ettei latausruutu vilahda. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var n=performance.getEntriesByType("navigation")[0];if(n&&n.type==="reload")document.documentElement.dataset.ohitaLataus="1"}catch(e){}`,
          }}
        />
        {/* VÄLIAIKAINEN mittaustila (?diag=1) */}
        <script dangerouslySetInnerHTML={{ __html: diagInitScript }} />
        <SmoothScroll>
          <Diag />
          <Preloader />
          <Navbar />
          <main id="sisalto">{children}</main>
          <BoxReveal />
          <ContactFooter />
          <TabBar />
        </SmoothScroll>
        {/* Evästeetön kävijäanalytiikka (Vercel Web Analytics) – ei vaadi suostumusta */}
        <Analytics />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            "@id": `${site.url}/#yritys`,
            name: site.name,
            description: site.description,
            url: site.url,
            image: `${site.url}/opengraph-image`,
            // Virallinen logo Googlelle (neliö, vähintään 112 px)
            logo: `${site.url}/brand/logo-512.png`,
            telephone: site.contact.phone,
            email: site.contact.email,
            taxID: site.contact.businessId,
            address: { "@type": "PostalAddress", addressLocality: "Helsinki", addressCountry: "FI" },
            areaServed: ["Helsinki", "Espoo", "Vantaa", "Suomi"],
            knowsLanguage: "fi",
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "Palvelut",
              itemListElement: services.map((s) => ({
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: s.title, description: s.short, url: `${site.url}/palvelut#${s.slug}` },
              })),
            },
          }}
        />
        <Grain />
      </body>
    </html>
  );
}
