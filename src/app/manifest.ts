import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HEMORELAY — Blood Donation & Donor Management System",
    short_name: "HEMORELAY",
    description:
      "Connecting Donors. Delivering Hope. Blood Donation & Donor Management System across all 64 districts of Bangladesh.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F9FC",
    theme_color: "#D71920",
    icons: [
      {
        src: "/brand/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/icon-512.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
