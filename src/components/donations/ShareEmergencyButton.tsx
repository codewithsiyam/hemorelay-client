"use client";

import React, { useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import type { DonationRequest } from "@/types";
import { toast } from "sonner";

export function ShareEmergencyButton({ request }: { request: DonationRequest }) {
  const [copied, setCopied] = useState(false);

  const buildMessage = () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/donation-requests/${request.id}`
        : `/donation-requests/${request.id}`;

    return [
      `URGENT BLOOD NEEDED (${request.bloodGroup})`,
      `Recipient: ${request.recipientName}`,
      `Hospital: ${request.hospitalName}`,
      `Location: ${request.recipientUpazila}, ${request.recipientDistrict}`,
      `Date & Time: ${request.donationDate} at ${request.donationTime}`,
      `Details & Donate: ${url}`,
    ].join("\n");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildMessage());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      toast.success("Request details copied to clipboard");
    } catch {
      toast.error("Could not copy to clipboard. Please copy the address bar link instead.");
    }
  };

  const handleShare = async () => {
    const text = buildMessage();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `Urgent ${request.bloodGroup} blood needed — HEMORELAY`,
          text,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Sharing is unavailable here — details copied so you can paste them anywhere.");
    } catch {
      toast.error("Sharing is not supported in this browser.");
    }
  };

  const handleWhatsApp = () => {
    const encoded = encodeURIComponent(buildMessage());
    window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener,noreferrer");
  };

  const baseButton =
    "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-1";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className={`${baseButton} border-slate-300 bg-white text-slate-700 hover:bg-slate-50`}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {copied ? "Copied" : "Copy Details"}
      </button>
      <button
        type="button"
        onClick={handleWhatsApp}
        className={`${baseButton} border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700`}
      >
        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
        WhatsApp
      </button>
      <button
        type="button"
        onClick={handleShare}
        className={`${baseButton} border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100`}
      >
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        Share
      </button>
    </div>
  );
}
