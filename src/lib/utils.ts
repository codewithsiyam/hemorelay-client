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

export function getUrgencyBadge(donationDate: string): {
  label: string;
  tone: "critical" | "soon" | "scheduled";
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${donationDate}T00:00:00`);
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 1) return { label: "Urgent (<= 24h)", tone: "critical" };
  if (diffDays <= 3) return { label: "Upcoming (2-3 days)", tone: "soon" };
  return { label: "Scheduled", tone: "scheduled" };
}
