"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Ticket,
  Users,
  XCircle,
} from "lucide-react";
import { DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/data/bangladesh";
import { useAuth } from "@/features/auth/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api/client";
import { cn, todayDhaka } from "@/lib/utils";
import type { BloodDrive } from "@/types";
import { toast } from "sonner";

interface RegistrationRow {
  id: string;
  userId: string;
  name: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  createdAt: string;
}

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-100";

export default function BloodDrivesAdminPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const today = todayDhaka();

  const [drives, setDrives] = useState<BloodDrive[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    district: "Dhaka",
    upazila: UPAZILAS_BY_DISTRICT["Dhaka"]?.[0] || "Savar",
    venue: "",
    address: "",
    date: "",
    startTime: "09:00",
    endTime: "14:00",
    organizer: "HEMORELAY Community Team",
    description: "",
    capacity: "120",
  });

  const [registrationsDrive, setRegistrationsDrive] = useState<BloodDrive | null>(null);
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiFetch<{ items: BloodDrive[] }>("/api/blood-drives?status=all", {
          requireAuth: true,
        });
        if (cancelled) return;
        setDrives(res.items);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to load blood drives.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isAdmin, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  const upazilas = UPAZILAS_BY_DISTRICT[form.district] || [];

  const updateForm = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.title.trim().length < 3) return toast.error("Enter a drive title (at least 3 characters).");
    if (form.venue.trim().length < 2) return toast.error("Enter the venue name.");
    if (form.address.trim().length < 3) return toast.error("Enter the full venue address.");
    if (!form.date) return toast.error("Choose a drive date.");
    if (form.date < today) return toast.error("Blood drive date cannot be in the past.");
    if (form.endTime <= form.startTime) return toast.error("End time must be after the start time.");
    if (form.description.trim().length < 10) return toast.error("Write a short description (at least 10 characters).");
    const capacityNumber = Number(form.capacity);
    if (!Number.isFinite(capacityNumber) || capacityNumber < 1 || capacityNumber > 1000) {
      return toast.error("Capacity must be between 1 and 1000 seats.");
    }

    setSubmitting(true);
    try {
      await apiFetch<BloodDrive>("/api/blood-drives", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify({
          title: form.title.trim(),
          district: form.district,
          upazila: form.upazila,
          venue: form.venue.trim(),
          address: form.address.trim(),
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
          organizer: form.organizer.trim(),
          description: form.description.trim(),
          capacity: Math.round(capacityNumber),
        }),
      });
      toast.success("Blood drive published. It is now visible on the public Blood Drives page.");
      setForm((prev) => ({
        ...prev,
        title: "",
        venue: "",
        address: "",
        date: "",
        description: "",
      }));
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create blood drive");
    } finally {
      setSubmitting(false);
    }
  };

  const changeStatus = async (drive: BloodDrive, status: BloodDrive["status"]) => {
    setBusyId(drive.id);
    try {
      const updated = await apiFetch<BloodDrive>(`/api/blood-drives/${drive.id}`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ status }),
      });
      setDrives((items) => items.map((item) => (item.id === drive.id ? { ...item, ...updated } : item)));
      toast.success(`Blood drive marked ${status}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update blood drive");
    } finally {
      setBusyId(null);
    }
  };

  const openRegistrations = async (drive: BloodDrive) => {
    setRegistrationsDrive(drive);
    setRegistrations([]);
    setRegistrationsLoading(true);
    try {
      const res = await apiFetch<{ items: RegistrationRow[] }>(
        `/api/blood-drives/${drive.id}/registrations`,
        { requireAuth: true }
      );
      setRegistrations(res.items);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load registrations");
      setRegistrationsDrive(null);
    } finally {
      setRegistrationsLoading(false);
    }
  };

  if (!user) return null;
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <p className="flex items-center gap-2 font-bold">
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          Administrator access required
        </p>
        <p className="mt-1 text-xs leading-relaxed">
          Only administrators can create and manage blood drives. <Link href="/blood-drives" className="font-semibold underline">View public blood drives</Link>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-700">Community events</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Blood Drives &amp; Camps</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Publish verified donation camps, track registrations, and close or cancel drives. Every
          status change is written to the audit log, and public listing shows upcoming and completed drives.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        {/* Create form */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CalendarPlus className="h-4 w-4 text-rose-700" aria-hidden="true" />
            Create a blood drive
          </h2>
          <form onSubmit={handleCreate} className="mt-4 space-y-4" noValidate>
            <div>
              <label htmlFor="drive-title" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Drive title
              </label>
              <input
                id="drive-title"
                type="text"
                maxLength={140}
                value={form.title}
                onChange={(e) => updateForm("title", e.target.value)}
                placeholder="e.g. Winter Blood Donation Camp 2026"
                className={inputClass}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="drive-district" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  District
                </label>
                <select
                  id="drive-district"
                  value={form.district}
                  onChange={(e) => {
                    const district = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      district,
                      upazila: UPAZILAS_BY_DISTRICT[district]?.[0] || "",
                    }));
                  }}
                  className={inputClass}
                >
                  {DISTRICTS.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="drive-upazila" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Upazila
                </label>
                <select
                  id="drive-upazila"
                  value={form.upazila}
                  onChange={(e) => updateForm("upazila", e.target.value)}
                  className={inputClass}
                >
                  {upazilas.map((upazila) => (
                    <option key={upazila} value={upazila}>
                      {upazila}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="drive-venue" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Venue
                </label>
                <input
                  id="drive-venue"
                  type="text"
                  maxLength={160}
                  value={form.venue}
                  onChange={(e) => updateForm("venue", e.target.value)}
                  placeholder="e.g. Community Hall"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="drive-organizer" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Organizer
                </label>
                <input
                  id="drive-organizer"
                  type="text"
                  maxLength={120}
                  value={form.organizer}
                  onChange={(e) => updateForm("organizer", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="drive-address" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Address
              </label>
              <input
                id="drive-address"
                type="text"
                maxLength={240}
                value={form.address}
                onChange={(e) => updateForm("address", e.target.value)}
                placeholder="Road, area, landmark"
                className={inputClass}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="drive-date" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Date
                </label>
                <input
                  id="drive-date"
                  type="date"
                  min={today}
                  value={form.date}
                  onChange={(e) => updateForm("date", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="drive-start" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Start time
                </label>
                <input
                  id="drive-start"
                  type="time"
                  value={form.startTime}
                  onChange={(e) => updateForm("startTime", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="drive-end" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  End time
                </label>
                <input
                  id="drive-end"
                  type="time"
                  value={form.endTime}
                  onChange={(e) => updateForm("endTime", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="drive-capacity" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Registration capacity (seats)
              </label>
              <input
                id="drive-capacity"
                type="number"
                min={1}
                max={1000}
                value={form.capacity}
                onChange={(e) => updateForm("capacity", e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="drive-description" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Description
              </label>
              <textarea
                id="drive-description"
                rows={3}
                maxLength={1000}
                value={form.description}
                onChange={(e) => updateForm("description", e.target.value)}
                placeholder="What donors should know: eligibility, what to bring, facilities…"
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? "Publishing…" : "Publish Blood Drive"}
            </button>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Only publish a drive when the venue, date, and organizer are genuinely confirmed.
            </p>
          </form>
        </section>

        {/* Drive list */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">All blood drives</h2>
              <p className="text-xs text-slate-500">
                {loading ? "Loading…" : `${drives.length} drive${drives.length === 1 ? "" : "s"} on record`}
              </p>
            </div>
            <button
              type="button"
              onClick={reload}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} aria-hidden="true" />
              Refresh
            </button>
          </div>

          {error && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              <span>{error}</span>
              <button type="button" onClick={reload} className="font-semibold underline">
                Retry
              </button>
            </div>
          )}

          {loading && drives.length === 0 ? (
            <div className="mt-5 space-y-3" aria-hidden="true">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-36 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : drives.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center">
              <Ticket className="mx-auto h-7 w-7 text-slate-400" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-slate-800">No blood drives yet</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Create the first drive using the form. It will appear on the public Blood Drives page.
              </p>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {drives.map((drive) => {
                const busy = busyId === drive.id;
                return (
                  <li key={drive.id} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900">{drive.title}</h3>
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset",
                              drive.status === "upcoming"
                                ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                                : drive.status === "completed"
                                  ? "bg-slate-100 text-slate-600 ring-slate-500/20"
                                  : "bg-rose-50 text-rose-700 ring-rose-600/20"
                            )}
                          >
                            {drive.status}
                          </span>
                        </div>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                            {drive.date} · {drive.startTime}–{drive.endTime}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                            {drive.venue}, {drive.upazila}, {drive.district}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {drive.organizer} · {drive.registeredCount} registered
                          {drive.capacity != null ? ` / ${drive.capacity} seats` : ""}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openRegistrations(drive)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          {drive.registeredCount}
                        </button>
                        {drive.status === "upcoming" && (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => changeStatus(drive, "completed")}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Complete
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => changeStatus(drive, "canceled")}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 disabled:opacity-50"
                            >
                              {busy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              Cancel
                            </button>
                          </>
                        )}
                        {drive.status !== "upcoming" && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => changeStatus(drive, "upcoming")}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                          >
                            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                            Reopen as Upcoming
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <Modal
        open={Boolean(registrationsDrive)}
        onClose={() => setRegistrationsDrive(null)}
        title={registrationsDrive ? `Registrations — ${registrationsDrive.title}` : "Registrations"}
        description={
          registrationsDrive
            ? `${registrations.length} registered volunteer${registrations.length === 1 ? "" : "s"}. Contact details are not collected for drives.`
            : undefined
        }
        size="lg"
      >
        {registrationsLoading ? (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading registrations…
          </div>
        ) : registrations.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500">
            No one has registered for this drive yet.
          </p>
        ) : (
          <ul className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {registrations.map((row, index) => (
              <li
                key={row.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#172B4D] text-xs font-bold text-white">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{row.name}</p>
                  <p className="truncate text-[11px] text-slate-500">
                    {row.bloodGroup} · {row.upazila}, {row.district}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 ring-1 ring-inset ring-rose-600/20">
                  {row.bloodGroup}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </div>
  );
}
