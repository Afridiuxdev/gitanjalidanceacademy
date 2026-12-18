import { cacheLife } from "next/cache";
import type { Style } from "@/content/site";
import { mediaUrl } from "@/lib/api";
import type { SiteData } from "@/lib/site-data";

/** Public address of the website. Set NEXT_PUBLIC_SITE_URL in production (e.g. https://www.gitanjalidance.in). */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Structured data that search engines read. Escapes "<" so content can never close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

const sameAs = (d: SiteData) =>
  [d.academy.instagram, d.academy.youtube].filter((u) => /^https?:\/\/[^/]+\/.+/.test(u)); // skip bare placeholder domains

/** The academy as a local business (Google Maps / knowledge panel), with its classes and monthly fees. */
export function businessJsonLd(d: SiteData, style?: Style) {
  const programs = style ? d.programs.filter((p) => p.style === style) : d.programs;
  const image = mediaUrl(style ? d.heroImages[style] : (d.heroImages.classical ?? d.heroImages.freestyle));
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "EducationalOrganization"],
    "@id": `${siteUrl}/#academy`,
    name: d.academy.name,
    url: siteUrl,
    telephone: d.academy.phoneDisplay.replace(/\s/g, ""),
    email: d.academy.email.endsWith(".example") ? undefined : d.academy.email,
    // No studio: a service-area business. Children are taught at home in the city, everyone else online.
    address: { "@type": "PostalAddress", addressLocality: d.academy.city, addressRegion: "Tamil Nadu", addressCountry: "IN" },
    areaServed: d.academy.homeAreas.length
      ? d.academy.homeAreas.map((name) => ({ "@type": "Place", name: `${name}, ${d.academy.city}` }))
      : { "@type": "City", name: d.academy.city },
    founder: { "@type": "Person", name: d.academy.teacher, sameAs: sameAs(d) },
    image: image ? new URL(image, siteUrl).toString() : `${siteUrl}/opengraph-image`,
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    paymentAccepted: "Cash, UPI, Credit Card, Debit Card, Net Banking",
    sameAs: sameAs(d),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: style === "classical" ? "Classical dance classes" : style === "freestyle" ? "Freestyle dance classes" : "Dance classes",
      itemListElement: programs.map((p) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Course",
          name: `${p.name} classes`,
          description: p.summary,
          provider: { "@id": `${siteUrl}/#academy` },
        },
        price: p.monthlyFee,
        priceCurrency: "INR",
        priceSpecification: [
          { "@type": "UnitPriceSpecification", name: "Online", price: p.monthlyFee, priceCurrency: "INR", unitText: "MONTH" },
          ...(p.homeFee != null
            ? [{ "@type": "UnitPriceSpecification", name: "At home", price: p.homeFee, priceCurrency: "INR", unitText: "MONTH" }]
            : []),
        ],
      })),
      ...(style
        ? []
        : [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Dance choreography for weddings, events, schools and colleges",
                url: `${siteUrl}/choreography`,
                provider: { "@id": `${siteUrl}/#academy` },
              },
            },
          ]),
    },
  };
}

export function faqJsonLd(d: SiteData, style: Style) {
  const faqs = d.faqs.filter((f) => f.style === style || f.style === "both");
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

/* ---------- Share images ---------- */

/**
 * Fetches one Google font, cut down to the characters drawn, for share images.
 * Returns null without network access; the image then uses the default font.
 */
export async function googleFont(family: string, text: string, weight = 400): Promise<ArrayBuffer | null> {
  "use cache";
  cacheLife("max");
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`, {
        signal: AbortSignal.timeout(5000),
      })
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export const shareSize = { width: 1200, height: 630 };

/* ---------- Share text ---------- */

/**
 * Open Graph and Twitter fields for a page. A page's openGraph replaces the layout's whole object,
 * so every page passes through here to keep the site name, locale and description in shares.
 */
export function shareMeta(url: string, title: string, description: string) {
  return {
    openGraph: { type: "website" as const, siteName: "Gitanjali Dance Academy", locale: "en_IN", url: siteUrl + url, title, description },
    twitter: { card: "summary_large_image" as const, title, description },
  };
}
