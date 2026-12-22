import type { Metadata } from "next";
import { DashboardShell } from "./DashboardShell";

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | HEMORELAY",
  },
  description: "Manage your HEMORELAY donor profile, blood requests, pledges and notifications.",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
