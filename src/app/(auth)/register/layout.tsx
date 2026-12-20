import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register as a Blood Donor",
  description:
    "Create a free HEMORELAY donor account with your blood group, district, and upazila to help patients across Bangladesh.",
  alternates: { canonical: "/register" },
  openGraph: {
    title: "Join as a Blood Donor | HEMORELAY",
    description:
      "Register once, keep your availability updated, and respond when a patient near you needs your blood group.",
    url: "/register",
  },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
