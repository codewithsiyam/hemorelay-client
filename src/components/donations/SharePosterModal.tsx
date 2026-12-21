"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Droplet,
  ThumbsUp,
  Loader2,
  MapPin,
  MessageCircle,
  Printer,
  QrCode,
  Share2,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { escapeHtml, printHtmlDocument } from "@/lib/print";
import { cn, getRequestUrgency, URGENCY_META } from "@/lib/utils";
import type { DonationRequest } from "@/types";
import { toast } from "sonner";

function requestUrl(id: string): string {
  return typeof window !== "undefined"
    ? `${window.location.origin}/donation-requests/${id}`
    : `/donation-requests/${id}`;
}

function shareMessage(request: DonationRequest): string {
  const urgency = getRequestUrgency(request);
  const units = request.unitsNeeded ?? 1;
  return [
    `${urgency === "critical" ? "CRITICAL" : urgency === "urgent" ? "URGENT" : "BLOOD NEEDED"} — ${request.bloodGroup} blood needed (${units} unit${units > 1 ? "s" : ""})`,
    `Recipient: ${request.recipientName}`,
    `Hospital: ${request.hospitalName}`,
    `Location: ${request.recipientUpazila}, ${request.recipientDistrict}`,
    `Date & Time: ${request.donationDate} at ${request.donationTime}`,
    `Details & Donate: ${requestUrl(request.id)}`,
  ].join("\n");
}

function buildPosterHtml(request: DonationRequest, qrDataUrl: string): string {
  const urgency = getRequestUrgency(request);
  const urgencyMeta = URGENCY_META[urgency];
  const units = request.unitsNeeded ?? 1;
  const url = requestUrl(request.id);
  return `
  <div style="border:8px solid #172B4D;border-radius:18px;overflow:hidden;background:#fff;">
    <div style="background:#172B4D;color:#fff;padding:22px 28px;display:flex;align-items:center;justify-content:space-between;gap:16px;">
      <div>
        <div style="font-size:26px;font-weight:900;letter-spacing:0.5px;">HEMO<span style="color:#ff6b8a;">RELAY</span></div>
        <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#cbd5e1;margin-top:2px;">Connecting Donors. Delivering Hope.</div>
      </div>
      <div style="background:${urgency === "critical" ? "#D7193F" : urgency === "urgent" ? "#d97706" : "#334155"};padding:8px 16px;border-radius:999px;font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;">${urgencyMeta.label}</div>
    </div>

    <div style="padding:30px 28px 24px;display:flex;gap:26px;align-items:center;">
      <div style="flex:1;min-width:0;">
        <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#64748b;font-weight:700;">Blood group needed</div>
        <div style="display:flex;align-items:center;gap:12px;margin-top:4px;">
          <span style="font-size:76px;line-height:1;font-weight:900;color:#D7193F;">${escapeHtml(request.bloodGroup)}</span>
          <div>
            <div style="font-size:15px;font-weight:800;color:#172B4D;">${units} unit${units > 1 ? "s" : ""} needed</div>
            <div style="font-size:12px;color:#64748b;">Patient: ${escapeHtml(request.recipientName)}</div>
          </div>
        </div>
        <div style="margin-top:18px;display:grid;gap:9px;font-size:13px;color:#1e293b;line-height:1.5;">
          <div><strong>Hospital:</strong> ${escapeHtml(request.hospitalName)}</div>
          <div><strong>Address:</strong> ${escapeHtml(request.addressLine)}, ${escapeHtml(request.recipientUpazila)}, ${escapeHtml(request.recipientDistrict)}</div>
          <div><strong>When:</strong> ${escapeHtml(request.donationDate)} at ${escapeHtml(request.donationTime)}</div>
        </div>
      </div>
      <div style="flex:0 0 190px;text-align:center;">
        <img src="${qrDataUrl}" alt="QR code to open this request" style="width:180px;height:180px;display:block;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;padding:5px;background:#fff;" />
        <div style="margin-top:8px;font-size:10px;color:#475569;line-height:1.4;word-break:break-all;">Scan to view details &amp; donate<br/><strong style="color:#172B4D;">${escapeHtml(url.replace(/^https?:\/\//, ""))}</strong></div>
      </div>
    </div>

    <div style="margin:0 28px;border-top:1px dashed #cbd5e1;padding:14px 0 18px;display:flex;justify-content:space-between;gap:16px;font-size:11px;color:#475569;">
      <div><strong style="color:#172B4D;">How to help:</strong> scan the QR or visit the link, sign in, and press &ldquo;Donate Now&rdquo;. For emergency coordination only — hospital cross-matching is always required.</div>
      <div style="text-align:right;white-space:nowrap;color:#94a3b8;">hemorelay.vercel.app</div>
    </div>
  </div>`;
}

export function SharePosterButton({
  request,
  className,
  compact = false,
}: {
  request: DonationRequest;
  className?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrError, setQrError] = useState("");
  const [copied, setCopied] = useState(false);

  const url = useMemo(() => requestUrl(request.id), [request.id]);
  const urgency = getRequestUrgency(request);
  const message = useMemo(() => shareMessage(request), [request]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      try {
        const QRCode = (await import("qrcode")).default;
        const dataUrl = await QRCode.toDataURL(url, {
          width: 480,
          margin: 1,
          errorCorrectionLevel: "M",
          color: { dark: "#172B4D", light: "#FFFFFF" },
        });
        if (!cancelled) setQrDataUrl(dataUrl);
      } catch (err) {
        if (!cancelled) {
          setQrError(err instanceof Error ? err.message : "Could not generate the QR code.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, url]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${message}\n${url}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      toast.success("Share message and link copied");
    } catch {
      toast.error("Could not copy. Please copy the link from the address bar.");
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${URGENCY_META[urgency].label} ${request.bloodGroup} blood needed — HEMORELAY`,
          text: message,
          url,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    await handleCopy();
  };

  const handlePrint = () => {
    if (!qrDataUrl) {
      toast.error("QR code is still loading. Please try again in a moment.");
      return;
    }
    printHtmlDocument(
      `HEMORELAY Blood Request Poster — ${request.bloodGroup}`,
      buildPosterHtml(request, qrDataUrl),
      `@page { size: A4 portrait; margin: 10mm; }`
    );
  };

  const actionButton =
    "inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:opacity-50";

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setQrError("");
          setOpen(true);
        }}
        aria-label={`Share or print QR poster for ${request.recipientName}'s ${request.bloodGroup} blood request`}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50",
          className
        )}
      >
        {compact ? (
          <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {!compact && "Share / QR Poster"}
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Share & Print QR Poster"
        description="Spread this request on WhatsApp, Facebook, or print a flyer with a QR code that opens the request page."
        size="xl"
      >
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
                {qrDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrDataUrl}
                    alt={`QR code linking to this ${request.bloodGroup} blood request`}
                    className="h-full w-full object-contain"
                  />
                ) : qrError ? (
                  <span className="px-2 text-center text-[11px] text-rose-700">{qrError}</span>
                ) : (
                  <Loader2 className="h-6 w-6 animate-spin text-slate-400" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-extrabold text-rose-800">
                    <Droplet className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    {request.bloodGroup} · {request.unitsNeeded ?? 1} unit{(request.unitsNeeded ?? 1) > 1 ? "s" : ""}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset",
                      URGENCY_META[urgency].badgeClass
                    )}
                  >
                    {URGENCY_META[urgency].label}
                  </span>
                </div>
                <p className="mt-2 text-sm font-bold text-slate-900">{request.recipientName}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
                  {request.hospitalName}, {request.recipientUpazila}, {request.recipientDistrict}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {request.donationDate} · {request.donationTime}
                </p>
                <p className="mt-2 break-all rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] text-slate-600">
                  {url}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            <button
              type="button"
              onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer")}
              className={cn(actionButton, "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700")}
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              WhatsApp
            </button>
            <button
              type="button"
              onClick={() =>
                window.open(
                  `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(message)}`,
                  "_blank",
                  "noopener,noreferrer,width=640,height=560"
                )
              }
              className={cn(actionButton, "border-sky-600 bg-sky-600 text-white hover:bg-sky-700")}
            >
              <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
              Facebook
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className={cn(actionButton, "border-slate-300 bg-white text-slate-700 hover:bg-slate-50")}
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              onClick={handleNativeShare}
              className={cn(actionButton, "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100")}
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              Share
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={!qrDataUrl}
              className={cn(actionButton, "border-slate-900 bg-slate-900 text-white hover:bg-slate-800")}
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print Poster
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            The poster includes the request link as a QR code. Share only real, genuine requests and
            never add private medical details to public posts.
          </p>
        </div>
      </Modal>
    </>
  );
}
