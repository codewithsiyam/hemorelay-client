import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Donation Requests" };

export default function MyDonationRequestsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
