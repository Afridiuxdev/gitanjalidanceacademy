import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gitanjali Dance Academy",
    short_name: "Gitanjali",
    description: "Classical and freestyle dance classes. Book a free trial class.",
    start_url: "/",
    display: "browser",
    background_color: "#3a0710",
    theme_color: "#3a0710",
    icons: [
      { src: "/icon.png", sizes: "64x64", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
