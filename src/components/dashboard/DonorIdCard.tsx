"use client";

import React, { useState } from "react";
import {
  Droplet,
  HeartPulse,
  MapPin,
  Printer,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { cn, todayDhaka } from "@/lib/utils";
import type { UserProfile } from "@/types";

/**
 * Digital Donor Card with a 3D flip: the front shows identity and blood
 * group, the back shows the voluntary donor pledge and coverage details.
 * Pure CSS 3D transforms (no animation loop); prints the front face only.
 */
export function DonorIdCard({ user }: { user: UserProfile }) {
  const [flipped, setFlipped] = useState(false);

  const memberSince = (() => {
    const raw = (user as UserProfile & { createdAt?: string }).createdAt;
    const date = raw ? new Date(raw) : null;
    if (!date || Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  })();

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
          Digital Donor Card
        </p>
        <button
          type="button"
          onClick={() => setFlipped((value) => !value)}
          aria-pressed={flipped}
          aria-label={flipped ? "Show the front of the donor card" : "Flip to the back of the donor card"}
          className="press inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm transition hover:border-rose-200 hover:text-rose-700 print:hidden"
        >
          <RefreshCw
            className={cn("h-3.5 w-3.5 transition-transform duration-500", flipped && "rotate-180")}
            aria-hidden="true"
          />
          {flipped ? "Show front" : "Flip card"}
        </button>
      </div>

      <div className="print-area h-[252px] w-full max-w-xl [perspective:1400px] sm:h-[236px]">
        <div
          className={cn(
            "flip-card-inner relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d]",
            flipped && "[transform:rotateY(180deg)]"
          )}
        >
          {/* ---------------- FRONT ---------------- */}
          <div
            inert={flipped ? true : undefined}
            className="flip-card-front absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#172B4D] via-[#13233F] to-[#3A0C1B] p-5 text-white shadow-lg [backface-visibility:hidden]"
          >
            <div
              className="card-sheen pointer-events-none absolute inset-0 opacity-70"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full bg-rose-600/25 blur-2xl"
              aria-hidden="true"
            />

            <div className="relative flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {user.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-14 w-14 shrink-0 rounded-full border-2 border-rose-300/80 object-cover"
                  />
                ) : (
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-rose-300/80 bg-rose-700 text-lg font-bold text-white">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <div className="brand-plate inline-flex rounded-lg px-2 py-1">
                    <Logo variant="horizontal" decorative className="brand-logo-plate h-4 w-auto" />
                  </div>
                  <h2 className="mt-1.5 truncate text-lg font-extrabold leading-tight text-white">
                    {user.name}
                  </h2>
                  <p className="flex items-center gap-1 text-xs text-slate-300">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden="true" />
                    <span className="truncate">
                      {user.upazila}, {user.district}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end">
                <span className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-sm font-extrabold text-white shadow-sm">
                  <Droplet className="h-4 w-4 fill-current" aria-hidden="true" />
                  {user.bloodGroup}
                </span>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {user.status === "active" ? "Active Donor" : "Blocked"}
                </span>
                <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-slate-400">
                  {user.pausedUntil && user.pausedUntil >= todayDhaka()
                    ? "Paused"
                    : user.isAvailable
                      ? "Available"
                      : "Unavailable"}
                </span>
              </div>
            </div>

            <div className="relative mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-slate-300">
              <div className="space-y-0.5">
                <p className="font-mono text-[11px] tracking-wide text-slate-300">
                  ID: {user.id.slice(0, 12).toUpperCase()}
                </p>
                {memberSince && <p className="text-[10px] text-slate-400">Member since {memberSince}</p>}
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="press inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 print:hidden"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Print / Save PDF
              </button>
            </div>
          </div>

          {/* ---------------- BACK ---------------- */}
          <div
            inert={flipped ? undefined : true}
            aria-hidden={!flipped}
            className="flip-card-back absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#3A0C1B] via-[#172B4D] to-[#0E1F38] p-5 text-white shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)]"
          >
            <div
              className="card-sheen pointer-events-none absolute inset-0 opacity-50 [animation-delay:-1.6s]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-rose-600/25 blur-2xl"
              aria-hidden="true"
            />

            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-rose-200">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Voluntary Donor Pledge
                </p>
                <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-slate-200">
                  I pledge to donate blood voluntarily and free of charge whenever I am medically
                  eligible, and to keep my blood group, district and availability accurate so
                  patients can reach me in time.
                </p>
              </div>
              <Logo
                variant="emblem"
                decorative
                className="hidden h-16 w-auto shrink-0 drop-shadow-lg sm:block"
              />
            </div>

            <div className="relative mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-[11px]">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Blood group
                </p>
                <p className="mt-0.5 flex items-center gap-1 font-bold text-rose-200">
                  <Droplet className="h-3 w-3 fill-current" aria-hidden="true" />
                  {user.bloodGroup}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Coverage
                </p>
                <p className="mt-0.5 truncate font-semibold text-white">
                  {user.upazila}, {user.district}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Card ID
                </p>
                <p className="mt-0.5 truncate font-mono text-[10px] text-slate-200">
                  {user.id.slice(0, 12).toUpperCase()}
                </p>
              </div>
            </div>

            <div className="relative mt-3 flex items-center justify-between gap-2 text-[10px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <HeartPulse className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                Connecting Donors. Delivering Hope.
              </span>
              <span className="font-semibold uppercase tracking-[0.12em] text-slate-300">
                hemorelay
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
