import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { RequestUrgency } from "@/types";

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

export const URGENCY_META: Record<
  RequestUrgency,
  { label: string; badgeClass: string; dotClass: string; description: string }
> = {
  normal: {
    label: "Normal",
    badgeClass: "bg-slate-100 text-slate-700 ring-slate-500/20",
    dotClass: "bg-slate-400",
    description: "Routine requirement — donors can schedule within the requested date.",
  },
  urgent: {
    label: "Urgent",
    badgeClass: "bg-amber-50 text-amber-800 ring-amber-600/30",
    dotClass: "bg-amber-500",
    description: "Needed soon — please respond as quickly as you can.",
  },
  critical: {
    label: "Critical",
    badgeClass: "bg-rose-100 text-rose-800 ring-rose-600/30",
    dotClass: "bg-rose-600",
    description: "Life-threatening emergency — donors are needed immediately.",
  },
};

export function getRequestUrgency(request: { urgency?: RequestUrgency }): RequestUrgency {
  return request.urgency === "urgent" || request.urgency === "critical"
    ? request.urgency
    : "normal";
}

/** Today's calendar date (YYYY-MM-DD) in Bangladesh time. */
export function todayDhaka(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
}

export function addDaysToDateString(value: string, days: number): string {
  const date = new Date(`${value}T00:00:00+06:00`);
  if (Number.isNaN(date.getTime())) return value;
  date.setUTCDate(date.getUTCDate() + days);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(date);
}
