import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Carbon Baseline",
    short_name: "CarbonBase",
    description:
      "Understand what actually moves your carbon footprint — with sources, ranges, and no fake precision.",
    start_url: "/",
    display: "standalone",
    background_color: "#f0faf4",
    theme_color: "#2d6a4f",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
