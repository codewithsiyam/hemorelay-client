import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBdt(amountBdt: number): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(amountBdt);
}

export function getUrgencyBadge(
  donationDate: string,
  donationTime?: string
): {
  label: string;
  tone: "critical" | "soon" | "scheduled" | "expired";
} {
  const time = donationTime && /^\d{2}:\d{2}$/.test(donationTime) ? donationTime : "23:59";
  const target = new Date(`${donationDate}T${time}:00+06:00`);
  if (!donationDate || Number.isNaN(target.getTime())) {
    return { label: "Date TBD", tone: "scheduled" };
  }
  const diffMs = target.getTime() - Date.now();
  if (diffMs < 0) return { label: "Expired", tone: "expired" };
  const diffHours = diffMs / (1000 * 60 * 60);
  if (diffHours <= 24) return { label: "Urgent (≤ 24h)", tone: "critical" };
  if (diffHours <= 72) return { label: "Upcoming (2–3 days)", tone: "soon" };
  return { label: "Scheduled", tone: "scheduled" };
}
