import type { Metadata, Viewport } from "next";
import { MusicToggle } from "@/components/shared/music-toggle";
import { Archivo, Big_Shoulders, Rozha_One, Spectral } from "next/font/google";
import { EnquiryProvider } from "@/components/shared/enquiry";
import { getSiteData } from "@/lib/site-data";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

const rozha = Rozha_One({ weight: "400", subsets: ["latin"], variable: "--font-rozha-one", display: "swap" });
const spectral = Spectral({
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-spectral-serif",
  display: "swap",
});
const shoulders = Big_Shoulders({ subsets: ["latin"], variable: "--font-big-shoulders", display: "swap", adjustFontFallback: false });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // The GitHub Pages preview is for review only: keep it out of search results.
  ...(process.env.PAGES_PREVIEW === "1" ? { robots: { index: false, follow: false } } : {}),
  title: {
    default: "Gitanjali Dance Academy | Classical and freestyle dance classes",
    template: "%s | Gitanjali Dance Academy",
  },
  description:
    "Bharatanatyam, Kathak, hip-hop, contemporary, Bollywood and Zumba classes for kids and adults. Book a free trial class.",
  alternates: { canonical: "/" },
  applicationName: "Gitanjali Dance Academy",
  openGraph: { type: "website", siteName: "Gitanjali Dance Academy", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#3a0710",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const d = await getSiteData();
  return (
    <html
      lang="en"
      className={`${rozha.variable} ${spectral.variable} ${shoulders.variable} ${archivo.variable} antialiased`}
    >
      <body className="min-h-dvh">
        <EnquiryProvider
          programs={d.programs}
          whatsappNumber={d.academy.whatsappNumber}
          academyName={d.academy.name}
          admissionFee={d.academy.admissionFee}
          paymentsEnabled={d.paymentsEnabled}
        >
          {children}
        </EnquiryProvider>
        <MusicToggle />
      </body>
    </html>
  );
}
