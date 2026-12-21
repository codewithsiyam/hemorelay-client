"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  RefreshCw,
  Ticket,
  Users,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { apiFetch } from "@/lib/api/client";
import { cn, todayDhaka } from "@/lib/utils";
import type { BloodDrive } from "@/types";
import { toast } from "sonner";

export function BloodDrivesExplorer() {
  const { user } = useAuth();
  const router = useRouter();
  const [drives, setDrives] = useState<BloodDrive[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "upcoming" | "completed">("all");

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiFetch<{ items: BloodDrive[] }>("/api/blood-drives", {
          requireAuth: Boolean(user),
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
  }, [reloadKey, user]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  const handleRegister = async (drive: BloodDrive) => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent("/blood-drives")}`);
      return;
    }
    setBusyId(drive.id);
    try {
      if (drive.registered) {
        await apiFetch(`/api/blood-drives/${drive.id}/register`, {
          method: "DELETE",
          requireAuth: true,
        });
        setDrives((items) =>
          items.map((item) =>
            item.id === drive.id
              ? { ...item, registered: false, registeredCount: Math.max(0, item.registeredCount - 1) }
              : item
          )
        );
        toast.success("Your registration was canceled.");
      } else {
        const res = await apiFetch<{ registered: boolean; registeredCount: number }>(
          `/api/blood-drives/${drive.id}/register`,
          { method: "POST", requireAuth: true }
        );
        setDrives((items) =>
          items.map((item) =>
            item.id === drive.id
              ? { ...item, registered: true, registeredCount: res.registeredCount }
              : item
          )
        );
        toast.success("You are registered! Please arrive on time and bring photo ID.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration action failed");
      reload();
    } finally {
      setBusyId(null);
    }
  };

  const today = todayDhaka();
  const visible = drives.filter((drive) => filter === "all" || drive.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm" role="tablist" aria-label="Filter blood drives">
          {(["all", "upcoming", "completed"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filter === tab}
              onClick={() => setFilter(tab)}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition",
                filter === tab ? "bg-[#172B4D] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={reload}
            className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 ring-1 ring-inset ring-rose-200"
          >
            Try again
          </button>
        </div>
      )}

      {loading && drives.length === 0 ? (
        <div className="grid gap-4 md:grid-cols-2" aria-hidden="true">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-3xl bg-white shadow-sm" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
            <Ticket className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            {drives.length === 0 ? "No blood drives are scheduled right now" : "No drives match this filter"}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            {drives.length === 0
              ? "Verified blood drives created by HEMORELAY administrators will appear here. Meanwhile, you can browse pending donation requests."
              : "Try another filter or refresh the list."}
          </p>
          <Link
            href="/donation-requests"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-800"
          >
            Browse Pending Requests
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {visible.map((drive) => {
            const isPast = drive.date < today;
            const canRegister = drive.status === "upcoming" && !isPast;
            const full = drive.spotsLeft != null && drive.spotsLeft <= 0 && !drive.registered;
            const busy = busyId === drive.id;
            const capacity = drive.capacity ?? null;
            const progress =
              capacity && capacity > 0
                ? Math.min(100, Math.round((drive.registeredCount / capacity) * 100))
                : null;
            return (
              <article
                key={drive.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative overflow-hidden bg-[#172B4D] p-5 text-white sm:p-6">
                  <div
                    className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-rose-600/30 blur-2xl"
                    aria-hidden="true"
                  />
                  <div className="relative flex items-start justify-between gap-3">
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-rose-200">
                        <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                        {drive.date}
                      </p>
                      <h2 className="mt-1.5 text-xl font-extrabold leading-tight">{drive.title}</h2>
                      <p className="mt-1 text-xs text-slate-300">
                        {drive.startTime}–{drive.endTime} · Organized by {drive.organizer}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset",
                        drive.status === "canceled"
                          ? "bg-rose-100 text-rose-800 ring-rose-300/40"
                          : drive.status === "completed"
                            ? "bg-slate-100 text-slate-700 ring-white/20"
                            : isPast
                              ? "bg-amber-50 text-amber-800 ring-amber-300/40"
                              : "bg-emerald-50 text-emerald-800 ring-emerald-300/40"
                      )}
                    >
                      {drive.status === "upcoming" && isPast ? "Date passed" : drive.status}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
                  <p className="text-sm leading-relaxed text-slate-600">{drive.description}</p>
                  <div className="grid gap-2.5 text-xs text-slate-600">
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                      <span>
                        <strong className="text-slate-900">{drive.venue}</strong>
                        <br />
                        {drive.address}, {drive.upazila}, {drive.district}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                      {drive.date}, {drive.startTime} to {drive.endTime}
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                      {drive.registeredCount} registered
                      {capacity != null ? ` of ${capacity} seats` : ""}
                      {drive.spotsLeft != null && drive.spotsLeft > 0
                        ? ` · ${drive.spotsLeft} spots left`
                        : ""}
                    </p>
                  </div>

                  {progress != null && (
                    <div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-rose-700 to-rose-500 transition-[width] duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <p className="mt-1 text-right text-[11px] font-semibold text-slate-500">{progress}% full</p>
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                    {drive.status === "canceled" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        This blood drive was canceled
                      </span>
                    ) : drive.status === "completed" || isPast ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Registration closed
                      </span>
                    ) : drive.registered ? (
                      <>
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          You are registered
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRegister(drive)}
                          disabled={busy}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                          Cancel registration
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRegister(drive)}
                        disabled={busy || full || (user?.status === "blocked")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {busy ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Ticket className="h-4 w-4" aria-hidden="true" />
                        )}
                        {full ? "Drive full" : user ? "Register to Attend" : "Sign in to Register"}
                      </button>
                    )}
                    {user?.status === "blocked" && canRegister && !drive.registered && (
                      <span className="text-[11px] font-medium text-rose-700">
                        Blocked accounts cannot register.
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
