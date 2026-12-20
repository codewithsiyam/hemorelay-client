import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search Blood Donors Across Bangladesh",
  description:
    "Search active, available blood donors by blood group, district, and upazila across all 64 districts and 495 upazilas of Bangladesh. Results appear only after you submit a search.",
  alternates: { canonical: "/search-donors" },
  openGraph: {
    title: "Search Blood Donors | HEMORELAY",
    description:
      "Find compatible blood donors by blood group, district, and upazila anywhere in Bangladesh.",
    url: "/search-donors",
  },
};

export default function SearchDonorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
