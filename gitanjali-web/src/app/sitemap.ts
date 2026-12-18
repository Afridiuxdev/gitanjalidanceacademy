import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { policyPages } from "@/content/policies";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/classical`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/freestyle`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/choreography`, changeFrequency: "monthly", priority: 0.8 },
    ...policyPages.map(({ href }) => ({ url: siteUrl + href })),
  ];
}
