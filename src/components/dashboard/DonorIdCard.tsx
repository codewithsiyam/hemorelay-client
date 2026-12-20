"use client";

import React from "react";
import { Droplet, MapPin, Printer, ShieldCheck } from "lucide-react";
import type { UserProfile } from "@/types";

export function DonorIdCard({ user }: { user: UserProfile }) {
  return (
    <div className="print-area rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950 p-6 text-white shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {user.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatar}
              alt={user.name}
              className="h-14 w-14 rounded-full border-2 border-rose-400 object-cover"
            />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-rose-400 bg-rose-700 text-lg font-bold text-white">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
              HEMORELAY · Digital Donor Card
            </p>
            <h2 className="text-lg font-bold text-white">{user.name}</h2>
            <p className="flex items-center gap-1 text-xs text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-rose-400" />
              {user.upazila}, {user.district}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <span className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-sm font-extrabold text-white shadow-sm">
            <Droplet className="h-4 w-4 fill-current" />
            {user.bloodGroup}
          </span>
          <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            {user.status === "active" ? "Active Donor" : "Blocked"}
          </span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-slate-300">
        <span>ID: {user.id.slice(0, 12)}</span>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 print:hidden"
        >
          <Printer className="h-3.5 w-3.5" />
          Print / Save Card PDF
        </button>
      </div>
    </div>
  );
}
