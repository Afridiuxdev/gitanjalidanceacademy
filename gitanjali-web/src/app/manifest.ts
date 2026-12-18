import type { MetadataRoute } from "next";

// Set only for the GitHub Pages preview, which lives under /<repo>.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gitanjali Dance Academy",
    short_name: "Gitanjali",
    description: "Classical and freestyle dance classes. Book a free trial class.",
    start_url: `${base}/`,
    display: "browser",
    background_color: "#3a0710",
    theme_color: "#3a0710",
    icons: [
      { src: `${base}/icon.png`, sizes: "64x64", type: "image/png" },
      { src: `${base}/apple-icon.png`, sizes: "180x180", type: "image/png" },
    ],
  };
}
