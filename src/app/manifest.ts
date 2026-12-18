import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PulseBridge BD — Blood Donation Network",
    short_name: "PulseBridge BD",
    description:
      "Bangladesh-focused blood donation platform connecting voluntary donors with patients across all 64 districts.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#be123c",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
