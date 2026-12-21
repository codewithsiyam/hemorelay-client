"use client";

import React, { useState } from "react";
import { Flag, Loader2, ShieldAlert } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const REASONS = [
  "Fake or suspicious request",
  "Spam or duplicate content",
  "Abusive or inappropriate message",
  "Wrong or misleading medical details",
  "Other safety concern",
] as const;

export function ReportButton({
  targetType,
  targetId,
  label = "Report",
  className,
}: {
  targetType: "donationRequest" | "user";
  targetId: string;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>(REASONS[0]);
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch("/api/reports", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify({ targetType, targetId, reason, details: details.trim() }),
      });
      toast.success("Report submitted. An administrator will review it.");
      setOpen(false);
      setDetails("");
      setReason(REASONS[0]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit report");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700",
          className
        )}
      >
        <Flag className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </button>

      <Modal
        open={open}
        onClose={() => {
          if (!submitting) setOpen(false);
        }}
        title="Report a safety concern"
        description="Reports go privately to HEMORELAY administrators. False reports may be dismissed."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="report-reason" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Reason
            </label>
            <select
              id="report-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
            >
              {REASONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="report-details" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Details <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="report-details"
              rows={3}
              maxLength={1000}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              placeholder="Explain what looks suspicious or unsafe…"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-600 focus:outline-none"
            />
          </div>
          <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-relaxed text-amber-900">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            For a medical emergency, call the hospital or local emergency service directly. Do not
            share private health information in this report.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-800 disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {submitting ? "Submitting…" : "Submit Report"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
