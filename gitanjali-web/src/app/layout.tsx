import type { Metadata, Viewport } from "next";
import { MusicToggle } from "@/components/shared/music-toggle";
import { Archivo, Big_Shoulders, Rozha_One, Spectral } from "next/font/google";
import { EnquiryProvider } from "@/components/shared/enquiry";
import { getSiteData } from "@/lib/site-data";
import { shareMeta, siteUrl } from "@/lib/seo";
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
  // Next adds the base path (GitHub Pages preview) to image URLs itself, so the base is the bare origin there.
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_PATH ? new URL(siteUrl).origin : siteUrl),
  // The GitHub Pages preview is for review only: keep it out of search results.
  ...(process.env.PAGES_PREVIEW === "1" ? { robots: { index: false, follow: false } } : {}),
  title: {
    default: "Gitanjali Dance Academy | Dance classes in Chennai and online",
    template: "%s | Gitanjali Dance Academy",
  },
  description: "Learn Bharatanatyam, Kathak, hip-hop, Bollywood and Zumba with Geeta. Home classes for kids in Chennai, live online classes for all ages. First class free.",
  alternates: { canonical: "/" },
  applicationName: "Gitanjali Dance Academy",
  ...shareMeta("/", "Gitanjali Dance Academy | Dance classes in Chennai and online", "Learn Bharatanatyam, Kathak, hip-hop, Bollywood and Zumba with Geeta. Home classes for kids in Chennai, live online classes for all ages. First class free."),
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
