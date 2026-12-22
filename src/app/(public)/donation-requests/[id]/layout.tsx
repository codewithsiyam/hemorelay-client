import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Donation Request Details | HEMORELAY",
  description:
    "View verified blood donation request details, respond as a donor, share the request or add it to your calendar.",
  robots: { index: false, follow: false },
};

export default function DonationRequestDetailsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
