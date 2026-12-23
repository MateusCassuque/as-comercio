import type { Metadata, Viewport } from "next";
import { Outfit, Sora } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { site } from "@/lib/site";
import { SiteChrome } from "@/components/site-chrome";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { ScrollProgress } from "@/components/scroll-progress";
import { OG_IMAGE } from "@/lib/seo";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });

export const viewport: Viewport = { themeColor: "#011a3d" };

const titulo = `${site.name} | Comércio Geral e Prestação de Serviços no Lobito`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: titulo, template: `%s | ${site.name}` },
  description: site.desc,
  applicationName: site.name,
  keywords: [
    "comércio geral Lobito",
    "prestação de serviços Lobito",
    "fornecimento a empresas Lobito",
    "orçamentos e encomendas",
    "Restinga Lobito",
    "AS Comércio Geral",
  ],

  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    locale: "pt_AO",
    siteName: site.name,
    title: titulo,
    description: site.desc,
    url: "/",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: site.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.desc,
    images: [OG_IMAGE],
  },
  icons: { icon: "/icon.png", apple: "/icon.png" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: site.name,
  legalName: site.nomeLegal,
  url: site.url,
  image: `${site.url}/icon.png`,
  logo: `${site.url}/logo.png`,
  description: site.desc,
  ...(site.telefone && { telephone: site.telefone }),
  ...(site.email && { email: site.email }),
  address: {
    "@type": "PostalAddress",
    streetAddress: "Rua Vieira Machado, n.º 52, Restinga",
    addressLocality: "Lobito",
    addressCountry: "AO",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: site.geo.lat,
    longitude: site.geo.lng,
  },
  hasMap: site.maps,
  sameAs: Object.values(site.redes).filter(Boolean),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-AO">
      <body
        id="top"
        className={`${outfit.variable} ${sora.variable} font-sans`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SiteChrome
          topo={<Header />}
          rodape={<Footer />}
          extra={
            <>
              <ScrollProgress />
              <WhatsAppButton />
            </>
          }
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
