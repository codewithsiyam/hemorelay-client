import type { DonationRequest } from "@/types";

function toIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/** Build a single-event .ics calendar file for a blood donation request (Asia/Dhaka, +06:00). */
export function buildRequestIcs(request: DonationRequest): string {
  const start = new Date(`${request.donationDate}T${request.donationTime}:00+06:00`);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const locationParts = [request.hospitalName, request.addressLine, request.recipientUpazila, request.recipientDistrict]
    .filter(Boolean)
    .join(", ");
  const description = [
    `Blood group needed: ${request.bloodGroup} (${request.unitsNeeded ?? 1} unit${(request.unitsNeeded ?? 1) > 1 ? "s" : ""})`,
    `Patient: ${request.recipientName}`,
    request.requesterName ? `Requested by: ${request.requesterName}` : "",
    request.requesterEmail ? `Requester contact: ${request.requesterEmail}` : "",
    "",
    request.requestMessage,
    "",
    `View on HEMORELAY: /donation-requests/${request.id}`,
  ]
    .filter((line) => line !== undefined)
    .join("\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//HEMORELAY//Blood Donation Request//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:hemorelay-${request.id}@hemorelay`,
    `DTSTAMP:${toIcsUtc(new Date())}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    `SUMMARY:${escapeIcsText(`Blood Donation (${request.bloodGroup}) for ${request.recipientName} — HEMORELAY`)}`,
    `LOCATION:${escapeIcsText(locationParts)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Blood donation appointment starts in 2 hours",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/** Trigger a browser download of the request calendar file. */
export function downloadRequestIcs(request: DonationRequest): void {
  const ics = buildRequestIcs(request);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `hemorelay-donation-${request.id.slice(0, 8) || "request"}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
