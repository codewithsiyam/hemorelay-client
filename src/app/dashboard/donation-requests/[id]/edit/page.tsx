"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Eye, Lock } from "lucide-react";
import { BLOOD_GROUPS, DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/data/bangladesh";
import { useAuth } from "@/features/auth/AuthProvider";
import { ErrorState } from "@/components/ui/AsyncState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { apiFetch } from "@/lib/api/client";
import { URGENCY_META } from "@/lib/utils";
import type { DonationRequest, RequestUrgency } from "@/types";
import { toast } from "sonner";

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-rose-600 focus:outline-none";

export default function EditDonationRequestPage() {
  const params = useParams();
  const id = String(params.id || "");
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    recipientName: "",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Savar",
    hospitalName: "",
    addressLine: "",
    bloodGroup: "O+",
    urgency: "normal" as RequestUrgency,
    unitsNeeded: 1,
    donationDate: "",
    donationTime: "10:00",
    requestMessage: "",
  });

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiFetch<DonationRequest>(`/api/donation-requests/${id}`, {
          requireAuth: true,
        });
        if (cancelled) return;
        setRequest(data);
        setForm({
          recipientName: data.recipientName,
          recipientDistrict: data.recipientDistrict,
          recipientUpazila: data.recipientUpazila,
          hospitalName: data.hospitalName,
          addressLine: data.addressLine,
          bloodGroup: data.bloodGroup,
          urgency: data.urgency === "urgent" || data.urgency === "critical" ? data.urgency : "normal",
          unitsNeeded: data.unitsNeeded && data.unitsNeeded >= 1 ? data.unitsNeeded : 1,
          donationDate: data.donationDate,
          donationTime: data.donationTime,
          requestMessage: data.requestMessage,
        });
        setLoadError("");
      } catch (err) {
        if (cancelled) return;
        setRequest(null);
        setLoadError(err instanceof Error ? err.message : "Failed to load this request.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [id, reloadKey]);

  const upazilas = UPAZILAS_BY_DISTRICT[form.recipientDistrict] || [];
  const todayDhaka = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  const canEdit = request
    ? request.status === "pending" || user?.role === "admin"
    : false;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request) return;
    if (form.donationDate < todayDhaka) {
      toast.error("Donation date cannot be in the past.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch(`/api/donation-requests/${id}`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify(form),
      });
      toast.success("Donation request updated!");
      router.push(
        user?.role === "admin" ? "/dashboard/all-blood-donation-request" : "/dashboard/my-donation-requests"
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const backHref =
    user?.role === "admin" ? "/dashboard/all-blood-donation-request" : "/dashboard/my-donation-requests";

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="h-4 w-44 animate-pulse rounded bg-slate-200" />
        <div className="h-[28rem] animate-pulse rounded-3xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (loadError || !request) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-rose-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back
        </Link>
        <ErrorState
          message={loadError || "This donation request could not be found."}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      </div>
    );
  }

  if (!canEdit) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-rose-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back
        </Link>
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">This request can no longer be edited</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Requests can only be edited while their status is <strong>pending</strong>. This request
            is currently:
          </p>
          <div className="mt-3 flex justify-center">
            <StatusBadge status={request.status} />
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link
              href={`/donation-requests/${request.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              View Request Details
            </Link>
            <Link
              href={backHref}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Back to Requests
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-rose-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Requests
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-5">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Edit Donation Request
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Update details for <strong>{request.recipientName}</strong>.
              {user?.role === "admin" && request.status !== "pending"
                ? " As an administrator, this edit will be recorded in the audit log."
                : ""}
            </p>
          </div>
          <StatusBadge status={request.status} />
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-recipient-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Recipient Name
              </label>
              <input
                id="edit-recipient-name"
                type="text"
                required
                minLength={2}
                value={form.recipientName}
                onChange={(e) => setForm((f) => ({ ...f, recipientName: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="edit-blood" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Blood Group
              </label>
              <select
                id="edit-blood"
                value={form.bloodGroup}
                onChange={(e) => setForm((f) => ({ ...f, bloodGroup: e.target.value }))}
                className={inputClass}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-district" className="mb-1.5 block text-xs font-semibold text-slate-700">
                District
              </label>
              <select
                id="edit-district"
                value={form.recipientDistrict}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    recipientDistrict: e.target.value,
                    recipientUpazila: UPAZILAS_BY_DISTRICT[e.target.value]?.[0] || "",
                  }))
                }
                className={inputClass}
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="edit-upazila" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Upazila
              </label>
              <select
                id="edit-upazila"
                value={form.recipientUpazila}
                onChange={(e) => setForm((f) => ({ ...f, recipientUpazila: e.target.value }))}
                className={inputClass}
              >
                {upazilas.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-hospital" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Hospital Name
              </label>
              <input
                id="edit-hospital"
                type="text"
                required
                minLength={2}
                value={form.hospitalName}
                onChange={(e) => setForm((f) => ({ ...f, hospitalName: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="edit-address" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Address Line
              </label>
              <input
                id="edit-address"
                type="text"
                required
                minLength={3}
                value={form.addressLine}
                onChange={(e) => setForm((f) => ({ ...f, addressLine: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-priority" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Request Priority
              </label>
              <select
                id="edit-priority"
                value={form.urgency}
                onChange={(e) =>
                  setForm((f) => ({ ...f, urgency: e.target.value as RequestUrgency }))
                }
                className={inputClass}
              >
                {(Object.keys(URGENCY_META) as RequestUrgency[]).map((level) => (
                  <option key={level} value={level}>
                    {URGENCY_META[level].label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-slate-500">{URGENCY_META[form.urgency].description}</p>
            </div>
            <div>
              <label htmlFor="edit-units" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Units Needed
              </label>
              <select
                id="edit-units"
                value={form.unitsNeeded}
                onChange={(e) => setForm((f) => ({ ...f, unitsNeeded: Number(e.target.value) }))}
                className={inputClass}
              >
                {Array.from({ length: 10 }, (_, index) => index + 1).map((count) => (
                  <option key={count} value={count}>
                    {count} {count === 1 ? "unit (bag)" : "units (bags)"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-date" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Donation Date
              </label>
              <input
                id="edit-date"
                type="date"
                required
                min={todayDhaka}
                value={form.donationDate}
                onChange={(e) => setForm((f) => ({ ...f, donationDate: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="edit-time" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Donation Time
              </label>
              <input
                id="edit-time"
                type="time"
                required
                value={form.donationTime}
                onChange={(e) => setForm((f) => ({ ...f, donationTime: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="edit-message" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Request Message
            </label>
            <textarea
              id="edit-message"
              rows={4}
              required
              minLength={5}
              maxLength={1000}
              value={form.requestMessage}
              onChange={(e) => setForm((f) => ({ ...f, requestMessage: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5">
            <Link
              href={backHref}
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:opacity-50"
            >
              {saving ? "Updating…" : "Update Donation Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
