"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BLOOD_GROUPS, DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/data/bangladesh";
import { useAuth } from "@/features/auth/AuthProvider";
import { apiFetch } from "@/lib/api/client";
import { toast } from "sonner";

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user.status !== "active") {
      toast.error("Blocked users cannot create donation requests.");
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
    <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-xl font-bold text-slate-900">Create Blood Donation Request</h1>
      <p className="mt-1 text-xs text-slate-500">
        All new requests start with <strong>pending</strong> status automatically.
      </p>

      {user.status !== "active" && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800">
          Your account is currently blocked. Blocked accounts cannot submit new donation requests.
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Requester Name (Read-only)
            </label>
            <input
              type="text"
              readOnly
              value={user.name}
              className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Requester Email (Read-only)
            </label>
            <input
              type="email"
              readOnly
              value={user.email}
              className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-600"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Recipient Name</label>
            <input
              type="text"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Patient full name"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Blood Group</label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Recipient District
            </label>
            <select
              value={recipientDistrict}
              onChange={(e) => {
                setRecipientDistrict(e.target.value);
                setRecipientUpazila(UPAZILAS_BY_DISTRICT[e.target.value]?.[0] || "");
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Recipient Upazila
            </label>
            <select
              value={recipientUpazila}
              onChange={(e) => setRecipientUpazila(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
            <label className="mb-1 block text-xs font-semibold text-slate-700">Hospital Name</label>
            <input
              type="text"
              required
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="e.g. Dhaka Medical College Hospital"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Full Address Line
            </label>
            <input
              type="text"
              required
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="e.g. Zahir Raihan Rd, Dhaka"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Donation Date</label>
            <input
              type="date"
              required
              value={donationDate}
              onChange={(e) => setDonationDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Donation Time</label>
            <input
              type="time"
              required
              value={donationTime}
              onChange={(e) => setDonationTime(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Request Message</label>
          <textarea
            rows={4}
            required
            minLength={5}
            value={requestMessage}
            onChange={(e) => setRequestMessage(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="Explain why blood is needed and any ward/bed details..."
          />
        </div>

        <button
          type="submit"
          disabled={submitting || user.status !== "active"}
          className="rounded-xl bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Blood Request"}
        </button>
      </form>
    </div>
  );
}
