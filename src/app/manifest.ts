import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HEMORELAY — Blood Donation & Donor Management System",
    short_name: "HEMORELAY",
    description:
      "Connecting Donors. Delivering Hope. Blood Donation & Donor Management System across all 64 districts of Bangladesh.",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F8FB",
    theme_color: "#172B4D",
    icons: [
      {
        src: "/images/brand/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/brand/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/brand/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/images/brand/hemorelay-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
