"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Droplet, Info, Lock } from "lucide-react";
import { BLOOD_GROUPS, DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/data/bangladesh";
import { useAuth } from "@/features/auth/AuthProvider";
import { apiFetch } from "@/lib/api/client";
import { toast } from "sonner";

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-rose-600 focus:outline-none";

export default function CreateDonationRequestPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [recipientName, setRecipientName] = useState("");
  const [recipientDistrict, setRecipientDistrict] = useState("Dhaka");
  const [recipientUpazila, setRecipientUpazila] = useState(
    UPAZILAS_BY_DISTRICT["Dhaka"]?.[0] || "Savar"
  );
  const [hospitalName, setHospitalName] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("10:00");
  const [requestMessage, setRequestMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!user) return null;
  const upazilas = UPAZILAS_BY_DISTRICT[recipientDistrict] || [];
  const todayDhaka = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  const isBlocked = user.status !== "active";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBlocked) {
      toast.error("Blocked accounts cannot create donation requests.");
      return;
    }
    if (donationDate < todayDhaka) {
      toast.error("Donation date cannot be in the past.");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch("/api/donation-requests", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify({
          recipientName,
          recipientDistrict,
          recipientUpazila,
          hospitalName,
          addressLine,
          bloodGroup,
          donationDate,
          donationTime,
          requestMessage,
        }),
      });
      toast.success("Blood donation request created with pending status!");
      router.push("/dashboard/my-donation-requests");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/dashboard/my-donation-requests"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-rose-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to My Donation Requests
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-rose-700">
              <Droplet className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              New request
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
              Create Blood Donation Request
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Every new request starts in <strong className="text-amber-700">pending</strong> status
              automatically and appears in the public request list.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            Status: Pending
          </span>
        </div>

        {isBlocked && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800"
          >
            Your account is currently blocked. Blocked accounts cannot submit new donation requests.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Requester (read-only) */}
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="requester-name"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600"
              >
                Requester Name
                <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                <span className="font-normal text-slate-400">read-only</span>
              </label>
              <input
                id="requester-name"
                type="text"
                readOnly
                value={user.name}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"
              />
            </div>
            <div>
              <label
                htmlFor="requester-email"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600"
              >
                Requester Email
                <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                <span className="font-normal text-slate-400">read-only</span>
              </label>
              <input
                id="requester-email"
                type="email"
                readOnly
                value={user.email}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"
              />
            </div>
          </div>

          {/* Recipient */}
          <fieldset className="space-y-4">
            <legend className="text-sm font-bold text-slate-900">Patient &amp; Blood Details</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="recipient-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Recipient Name
                </label>
                <input
                  id="recipient-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className={inputClass}
                  placeholder="Patient full name"
                />
              </div>
              <div>
                <label htmlFor="recipient-blood" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Blood Group
                </label>
                <select
                  id="recipient-blood"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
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
          </fieldset>

          {/* Location */}
          <fieldset className="space-y-4">
            <legend className="text-sm font-bold text-slate-900">Hospital &amp; Location</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="recipient-district"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Recipient District
                </label>
                <select
                  id="recipient-district"
                  value={recipientDistrict}
                  onChange={(e) => {
                    setRecipientDistrict(e.target.value);
                    setRecipientUpazila(UPAZILAS_BY_DISTRICT[e.target.value]?.[0] || "");
                  }}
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
                <label
                  htmlFor="recipient-upazila"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Recipient Upazila
                </label>
                <select
                  id="recipient-upazila"
                  value={recipientUpazila}
                  onChange={(e) => setRecipientUpazila(e.target.value)}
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
                <label htmlFor="hospital-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Hospital Name
                </label>
                <input
                  id="hospital-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={200}
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  className={inputClass}
                  placeholder="e.g. Dhaka Medical College Hospital"
                />
              </div>
              <div>
                <label htmlFor="address-line" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Address Line
                </label>
                <input
                  id="address-line"
                  type="text"
                  required
                  minLength={3}
                  maxLength={300}
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  className={inputClass}
                  placeholder="e.g. Zahir Raihan Rd, Dhaka"
                />
              </div>
            </div>
          </fieldset>

          {/* Schedule */}
          <fieldset className="space-y-4">
            <legend className="text-sm font-bold text-slate-900">Donation Schedule</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="donation-date" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Donation Date
                </label>
                <input
                  id="donation-date"
                  type="date"
                  required
                  min={todayDhaka}
                  value={donationDate}
                  onChange={(e) => setDonationDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="donation-time" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Donation Time
                </label>
                <input
                  id="donation-time"
                  type="time"
                  required
                  value={donationTime}
                  onChange={(e) => setDonationTime(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </fieldset>

          <div>
            <label htmlFor="request-message" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Request Message
            </label>
            <textarea
              id="request-message"
              rows={4}
              required
              minLength={5}
              maxLength={1000}
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              className={inputClass}
              placeholder="Explain why blood is needed and any ward/bed details…"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Private to signed-in users on the request details page — not shown on the public list.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-5">
            <Link
              href="/dashboard/my-donation-requests"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting || isBlocked}
              className="rounded-xl bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Submitting…" : "Submit Blood Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
