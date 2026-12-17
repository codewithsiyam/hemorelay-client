"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, CheckCircle2, Clock, Droplet, Hospital, MapPin, User } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { ShareEmergencyButton } from "@/components/donations/ShareEmergencyButton";
import { apiFetch } from "@/lib/api/client";
import type { DonationRequest } from "@/types";
import { toast } from "sonner";

export default function DonationRequestDetailsPage() {
  const params = useParams();
  const id = String(params.id || "");
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [reqData, setReqData] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [claiming, setClaiming] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<DonationRequest>(`/api/donation-requests/${id}`, {
        requireAuth: true,
      });
      setReqData(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load request details");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(`/donation-requests/${id}`)}`);
      return;
    }
    loadDetails();
  }, [authLoading, user, id, router, loadDetails]);

  const handleConfirmClaim = async () => {
    setClaiming(true);
    try {
      const updated = await apiFetch<DonationRequest>(`/api/donation-requests/${id}/claim`, {
        method: "POST",
        requireAuth: true,
      });
      setReqData(updated);
      setModalOpen(false);
      toast.success("Thank you! You have claimed this blood donation request.");
      loadDetails();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to claim request");
    } finally {
      setClaiming(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (!reqData) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">Donation request not found</h1>
        <Link href="/donation-requests" className="mt-4 inline-block text-sm font-semibold text-rose-700">
          ← Back to Pending Requests
        </Link>
      </div>
    );
  }

  const canClaim =
    reqData.status === "pending" &&
    user &&
    user.status === "active" &&
    reqData.requesterId !== user.id;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link
        href="/donation-requests"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-rose-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Donation Requests
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                <Droplet className="h-3.5 w-3.5 fill-current" />
                {reqData.bloodGroup}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-700">
                {reqData.status}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-900">{reqData.recipientName}</h1>
            <p className="text-sm text-slate-500">
              Requested by {reqData.requesterName} ({reqData.requesterEmail})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ShareEmergencyButton request={reqData} />
            {canClaim && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="rounded-xl bg-rose-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-rose-800"
              >
                Donate Now
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Hospital className="h-4 w-4 text-rose-600" /> Hospital Name
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{reqData.hospitalName}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <MapPin className="h-4 w-4 text-rose-600" /> Location & Address
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {reqData.addressLine} ({reqData.recipientUpazila}, {reqData.recipientDistrict})
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Calendar className="h-4 w-4 text-rose-600" /> Donation Date
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{reqData.donationDate}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Clock className="h-4 w-4 text-rose-600" /> Donation Time
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{reqData.donationTime}</p>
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
              <User className="h-4 w-4" /> Assigned Donor
            </p>
            <p className="mt-1 text-sm font-semibold text-emerald-950">
              {reqData.donorName} ({reqData.donorEmail})
            </p>
          </div>
        )}

        {/* Donation Status Timeline */}
        {reqData.timeline && reqData.timeline.length > 0 && (
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h2 className="text-sm font-bold text-slate-900">Donation Status Timeline</h2>
            <ol className="mt-3 space-y-2.5">
              {reqData.timeline.map((ev) => (
                <li key={ev.id} className="flex items-start gap-3 text-xs text-slate-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-rose-600" />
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

      {/* Confirm Donation Modal */}
      {modalOpen && user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Confirm Blood Donation</h2>
            <p className="mt-1 text-xs text-slate-600">
              By confirming, this request status will change from <strong>pending</strong> to{" "}
              <strong>inprogress</strong> and your donor details will be shared with the requester.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Donor Name (Read-only)
                </label>
                <input
                  type="text"
                  readOnly
                  value={user.name}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Donor Email (Read-only)
                </label>
                <input
                  type="email"
                  readOnly
                  value={user.email}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={claiming}
                onClick={handleConfirmClaim}
                className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
              >
                {claiming ? "Confirming..." : "Confirm Donation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
