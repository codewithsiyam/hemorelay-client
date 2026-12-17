"use client";

import React from "react";
import { Copy, Share2 } from "lucide-react";
import type { DonationRequest } from "@/types";
import { toast } from "sonner";

export function ShareEmergencyButton({ request }: { request: DonationRequest }) {
  const buildMessage = () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/donation-requests/${request.id}`
        : `/donation-requests/${request.id}`;

    return [
      `URGENT BLOOD NEEDED (${request.bloodGroup}) | জরুরি রক্তের প্রয়োজন`,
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
      toast.success("Emergency blood request card copied!");
    } catch {
      toast.error("Could not copy to clipboard");
    }
  };

  const handleWhatsApp = () => {
    const encoded = encodeURIComponent(buildMessage());
    window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        <Copy className="h-3.5 w-3.5" />
        Copy Card
      </button>
      <button
        type="button"
        onClick={handleWhatsApp}
        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
      >
        <Share2 className="h-3.5 w-3.5" />
        WhatsApp
      </button>
    </div>
  );
}
