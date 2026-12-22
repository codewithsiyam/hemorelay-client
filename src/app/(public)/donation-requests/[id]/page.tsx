"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Droplet,
  Hospital,
  Layers,
  MapPin,
  User,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { ShareEmergencyButton } from "@/components/donations/ShareEmergencyButton";
import { SharePosterButton } from "@/components/donations/SharePosterModal";
import { RequestFeedback } from "@/components/donations/RequestFeedback";
import { ReportButton } from "@/components/trust/ReportButton";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/AsyncState";
import { DonationPipeline } from "@/components/donations/DonationPipeline";
import { RequestChat } from "@/components/donations/RequestChat";
import { apiFetch } from "@/lib/api/client";
import { downloadRequestIcs } from "@/lib/calendar";
import {
  cn,
  getRequestUrgency,
  getUrgencyBadge,
  URGENCY_META,
} from "@/lib/utils";
import type { DonationRequest } from "@/types";
import { toast } from "sonner";

export default function DonationRequestDetailsPage() {
  const params = useParams();
  const id = String(params.id || "");
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [reqData, setReqData] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(`/donation-requests/${id}`)}`);
      return;
    }
    let active = true;
    apiFetch<DonationRequest>(`/api/donation-requests/${id}`, { requireAuth: true })
      .then((data) => {
        if (!active) return;
        setReqData(data);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load request details");
        setReqData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, user, id, router, reloadKey]);

  const reload = useCallback(() => {
    setLoading(true);
    setReloadKey((key) => key + 1);
  }, []);

  // Refresh the request in place (no full-page skeleton) so server-computed
  // fields such as donorName and the timeline appear right after an action.
  const syncRequest = useCallback(async () => {
    try {
      const data = await apiFetch<DonationRequest>(`/api/donation-requests/${id}`, {
        requireAuth: true,
      });
      setReqData(data);
    } catch {
      // Keep the optimistic state; the next navigation will re-fetch.
    }
  }, [id]);

  // Claim optimistically: the request flips to in-progress immediately and the
  // previous snapshot is restored with a toast if the atomic claim is rejected.
  const handleConfirmClaim = async () => {
    if (!user || !reqData) return;
    const previous = reqData;
    setClaiming(true);
    setModalOpen(false);
    setReqData((prev) =>
      prev
        ? {
            ...prev,
            status: "inprogress",
            donorId: user.id,
            donorName: user.name,
            donorEmail: user.email,
          }
        : prev
    );
    try {
      const updated = await apiFetch<DonationRequest>(`/api/donation-requests/${id}/claim`, {
        method: "POST",
        requireAuth: true,
      });
      if (updated) {
        setReqData((prev) => (prev ? { ...prev, ...updated } : updated));
      }
      toast.success("Thank you! You have claimed this blood donation request.");
      void syncRequest();
    } catch (err) {
      setReqData(previous);
      toast.error(err instanceof Error ? err.message : "Unable to claim request");
    } finally {
      setClaiming(false);
    }
  };

  // Status changes (Done / Canceled / Reopen) also apply optimistically.
  const handleStatusChange = async (status: "done" | "canceled" | "pending") => {
    if (!reqData) return;
    const previous = reqData;
    setUpdating(true);
    setReqData((prev) => (prev ? { ...prev, status } : prev));
    try {
      const updated = await apiFetch<DonationRequest>(`/api/donation-requests/${id}/status`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ status }),
      });
      if (updated) setReqData((prev) => (prev ? { ...prev, ...updated } : prev));
      toast.success(
        status === "done"
          ? "Donation marked as done. Thank you for saving a life!"
          : status === "canceled"
            ? "Request marked as canceled."
            : "Request reopened."
      );
      void syncRequest();
    } catch (err) {
      setReqData(previous);
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdating(false);
    }
  };

  if (authLoading || (loading && !error)) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-12" aria-hidden="true">
        <Skeleton className="h-4 w-44" />
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
            <div className="space-y-3">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <Skeleton className="h-7 w-56 max-w-full" />
              <Skeleton className="h-4 w-72 max-w-full" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-10 w-28 rounded-xl" />
              <Skeleton className="h-10 w-28 rounded-xl" />
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="rounded-xl bg-slate-50 p-4">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="mt-2 h-4 w-40 max-w-full" />
              </div>
            ))}
          </div>
          <Skeleton className="mt-6 h-20 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ErrorState message={error} onRetry={reload} />
        <div className="mt-5 text-center">
          <Link
            href="/donation-requests"
            className="text-sm font-semibold text-rose-700 hover:underline"
          >
            ← Back to Pending Requests
          </Link>
        </div>
      </div>
    );
  }

  if (!reqData) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">Donation request not found</h1>
        <Link
          href="/donation-requests"
          className="mt-4 inline-block text-sm font-semibold text-rose-700 hover:underline"
        >
          ← Back to Pending Requests
        </Link>
      </div>
    );
  }

  const isRequester = reqData.requesterId === user.id;
  const isAssignedDonor = Boolean(reqData.donorId) && reqData.donorId === user.id;
  const canClaim =
    reqData.status === "pending" && user.status === "active" && !isRequester;
  const canCancelPending = isRequester && reqData.status === "pending";
  const canCompleteDonation = isAssignedDonor && reqData.status === "inprogress";
  const urgency = getUrgencyBadge(reqData.donationDate, reqData.donationTime);
  const declaredUrgency = getRequestUrgency(reqData);
  const urgencyMeta = URGENCY_META[declaredUrgency];
  const unitsNeeded = reqData.unitsNeeded ?? 1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-12">
      <Link
        href="/donation-requests"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-rose-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Donation Requests
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                <Droplet className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                {reqData.bloodGroup}
              </span>
              <StatusBadge status={reqData.status} />
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset",
                  urgencyMeta.badgeClass
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", urgencyMeta.dotClass)} aria-hidden="true" />
                {urgencyMeta.label} priority
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                {urgency.label}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-900">{reqData.recipientName}</h1>
            <p className="mt-1 text-sm text-slate-600">
              Requested by {reqData.requesterName}
              {reqData.requesterEmail ? ` (${reqData.requesterEmail})` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ShareEmergencyButton request={reqData} />
            <SharePosterButton request={reqData} />
            {(reqData.status === "pending" || reqData.status === "inprogress") && (
              <button
                type="button"
                onClick={() => {
                  downloadRequestIcs(reqData);
                  toast.success("Calendar file downloaded. Open it to add the donation to your calendar.");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Add to Calendar
              </button>
            )}
            {!isRequester && (
              <ReportButton targetType="donationRequest" targetId={reqData.id} label="Report" />
            )}
            {canClaim && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="rounded-xl bg-rose-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800"
              >
                Donate Now
              </button>
            )}
            {canCancelPending && (
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange("canceled")}
                className="rounded-xl border border-rose-300 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
              >
                {updating ? "Updating..." : "Cancel Request"}
              </button>
            )}
          </div>
        </div>

        {canCompleteDonation && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
            <div>
              <p className="text-sm font-semibold text-rose-800">
                You are the assigned donor for this request
              </p>
              <p className="text-xs text-rose-700">
                Once you have donated, mark it done so the requester is notified and your 120-day
                cooldown tracker updates.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange("done")}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {updating ? "Updating..." : "Mark as Done"}
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange("canceled")}
                className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
              >
                Cancel Donation
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Hospital className="h-4 w-4 text-rose-600" aria-hidden="true" /> Hospital Name
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{reqData.hospitalName}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <MapPin className="h-4 w-4 text-rose-600" aria-hidden="true" /> Location &amp; Address
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {reqData.addressLine} ({reqData.recipientUpazila}, {reqData.recipientDistrict})
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Calendar className="h-4 w-4 text-rose-600" aria-hidden="true" /> Donation Date
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{reqData.donationDate}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Clock className="h-4 w-4 text-rose-600" aria-hidden="true" /> Donation Time
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{reqData.donationTime}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Layers className="h-4 w-4 text-rose-600" aria-hidden="true" /> Units Needed
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {unitsNeeded} unit{unitsNeeded > 1 ? "s" : ""} of blood
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span className={cn("h-2 w-2 rounded-full", urgencyMeta.dotClass)} aria-hidden="true" />
              Request Priority
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{urgencyMeta.label}</p>
            <p className="text-[11px] text-slate-500">{urgencyMeta.description}</p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Request Message
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{reqData.requestMessage}</p>
        </div>

        {reqData.donorName && (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
              <User className="h-4 w-4" aria-hidden="true" /> Assigned Donor
            </p>
            <p className="mt-1 text-sm font-semibold text-emerald-950">
              {reqData.donorName}
              {reqData.donorEmail ? ` (${reqData.donorEmail})` : ""}
            </p>
          </div>
        )}

        {/* Donation Status Timeline */}
        {reqData.timeline && reqData.timeline.length > 0 && (
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h2 className="text-sm font-bold text-slate-900">Donation Status Timeline</h2>
            <ol className="mt-3 space-y-3">
              {reqData.timeline.map((ev) => (
                <li key={ev.id} className="flex items-start gap-3 text-xs text-slate-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                  <div>
                    <span className="font-semibold uppercase text-slate-900">{ev.toStatus}</span>
                    {ev.reason && <span> — {ev.reason}</span>}
                    <span className="ml-2 text-slate-400">
                      ({new Date(ev.createdAt).toLocaleString()})
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      {/* Animated donation pipeline for this request */}
      <DonationPipeline status={reqData.status} className="mt-6" />

      {/* Private coordination chat: opens once a donor has claimed the request */}
      {reqData.donorId &&
        (reqData.status === "inprogress" || reqData.status === "done") &&
        (reqData.requesterId === user.id ||
          reqData.donorId === user.id ||
          user.role === "admin" ||
          user.role === "volunteer") && (
          <RequestChat
            key={reqData.id}
            requestId={reqData.id}
            currentUserId={user.id}
            isStaff={
              user.role === "admin" ||
              user.role === "volunteer" ||
              (reqData.requesterId !== user.id && reqData.donorId !== user.id)
            }
            className="mt-6"
          />
        )}

      {/* Requester thank-you / feedback after a completed donation */}
      <RequestFeedback request={reqData} />

      {/* Confirm Donation Modal */}
      <Modal
        open={modalOpen && Boolean(user)}
        onClose={() => {
          if (!claiming) setModalOpen(false);
        }}
        title="Confirm Blood Donation"
        description="By confirming, this request moves from pending to in progress and your donor name and email are shared with the requester."
        footer={
          <>
            <button
              type="button"
              disabled={claiming}
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={claiming}
              onClick={handleConfirmClaim}
              className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-800 disabled:opacity-50"
            >
              {claiming ? "Confirming..." : "Confirm Donation"}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label
              htmlFor="claim-donor-name"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Donor Name (read-only)
            </label>
            <input
              id="claim-donor-name"
              type="text"
              readOnly
              value={user.name}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="claim-donor-email"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Donor Email (read-only)
            </label>
            <input
              id="claim-donor-email"
              type="email"
              readOnly
              value={user.email}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
            />
          </div>
          {user.nextEligibleDate && new Date(user.nextEligibleDate) > new Date() && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Note: your last recorded donation was recent. Please confirm with the hospital that
              you are medically eligible to donate now.
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}
