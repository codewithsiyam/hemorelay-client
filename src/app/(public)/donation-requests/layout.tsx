import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pending Blood Donation Requests",
  description:
    "Browse verified pending blood donation requests from hospitals across Bangladesh by blood group, district, and urgency. Sign in to view full details and claim a request.",
  alternates: { canonical: "/donation-requests" },
  openGraph: {
    title: "Pending Blood Donation Requests | HEMORELAY",
    description:
      "See who needs blood near you across Bangladesh and respond as a volunteer donor.",
    url: "/donation-requests",
  },
};

export default function DonationRequestsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
