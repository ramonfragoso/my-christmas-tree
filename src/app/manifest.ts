import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "My Christmas Tree 2.0",
    short_name: "My Christmas Tree",
    description: "A cozy Christmas adventure around a very big tree",
    start_url: "/",
    display: "fullscreen",
    orientation: "landscape",
    background_color: "#0d2a2e",
    theme_color: "#0d2a2e",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  }
}
