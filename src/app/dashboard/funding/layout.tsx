import type { Metadata } from "next";

export const metadata: Metadata = { title: "Community Funding" };

export default function FundingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
