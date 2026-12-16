"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { BLOOD_GROUPS, DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/data/bangladesh";
import { apiFetch } from "@/lib/api/client";
import type { DonationRequest } from "@/types";
import { toast } from "sonner";

export default function EditDonationRequestPage() {
  const params = useParams();
  const id = String(params.id || "");
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    recipientName: "",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Savar",
    hospitalName: "",
    addressLine: "",
    bloodGroup: "O+",
    donationDate: "",
    donationTime: "10:00",
    requestMessage: "",
  });

  useEffect(() => {
    apiFetch<DonationRequest>(`/api/donation-requests/${id}`, { requireAuth: true })
      .then((data) => {
        setForm({
          recipientName: data.recipientName,
          recipientDistrict: data.recipientDistrict,
          recipientUpazila: data.recipientUpazila,
          hospitalName: data.hospitalName,
          addressLine: data.addressLine,
          bloodGroup: data.bloodGroup,
          donationDate: data.donationDate,
          donationTime: data.donationTime,
          requestMessage: data.requestMessage,
        });
      })
      .catch(() => toast.error("Failed to load request"))
      .finally(() => setLoading(false));
  }, [id]);

  const upazilas = UPAZILAS_BY_DISTRICT[form.recipientDistrict] || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch(`/api/donation-requests/${id}`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify(form),
      });
      toast.success("Donation request updated!");
      router.push("/dashboard/my-donation-requests");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-white" />;

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-xl font-bold text-slate-900">Edit Donation Request</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Recipient Name</label>
            <input
              type="text"
              required
              value={form.recipientName}
              onChange={(e) => setForm((f) => ({ ...f, recipientName: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Blood Group</label>
            <select
              value={form.bloodGroup}
              onChange={(e) => setForm((f) => ({ ...f, bloodGroup: e.target.value }))}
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
            <label className="mb-1 block text-xs font-semibold text-slate-700">District</label>
            <select
              value={form.recipientDistrict}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  recipientDistrict: e.target.value,
                  recipientUpazila: UPAZILAS_BY_DISTRICT[e.target.value]?.[0] || "",
                }))
              }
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
            <label className="mb-1 block text-xs font-semibold text-slate-700">Upazila</label>
            <select
              value={form.recipientUpazila}
              onChange={(e) => setForm((f) => ({ ...f, recipientUpazila: e.target.value }))}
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
              value={form.hospitalName}
              onChange={(e) => setForm((f) => ({ ...f, hospitalName: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Address Line</label>
            <input
              type="text"
              required
              value={form.addressLine}
              onChange={(e) => setForm((f) => ({ ...f, addressLine: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Donation Date</label>
            <input
              type="date"
              required
              value={form.donationDate}
              onChange={(e) => setForm((f) => ({ ...f, donationDate: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Donation Time</label>
            <input
              type="time"
              required
              value={form.donationTime}
              onChange={(e) => setForm((f) => ({ ...f, donationTime: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Request Message</label>
          <textarea
            rows={4}
            required
            value={form.requestMessage}
            onChange={(e) => setForm((f) => ({ ...f, requestMessage: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
        >
          {saving ? "Updating..." : "Update Donation Request"}
        </button>
      </form>
    </div>
  );
}
