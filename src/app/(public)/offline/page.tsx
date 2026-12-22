import type { Metadata } from "next";
import Link from "next/link";
import { Droplet, RefreshCw, WifiOff } from "lucide-react";

export const metadata: Metadata = {
  title: "You are offline",
  description: "HEMORELAY could not reach the network. Check your connection and try again.",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-12">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white text-center shadow-[0_28px_70px_-36px_rgba(23,43,77,0.4)]">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#D7193F] via-rose-400 to-[#172B4D]" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-16 -top-14 h-44 w-44 rounded-full bg-rose-100/70 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative p-7 sm:p-9">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#172B4D] text-rose-200 shadow-lg">
            <WifiOff className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-rose-700">
            <Droplet className="h-3.5 w-3.5" aria-hidden="true" />
            HEMORELAY offline
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900">
            You&apos;re offline
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            We can&apos;t reach HEMORELAY right now. Check your internet connection, then try again.
            In an emergency, please contact your nearest hospital or blood bank directly.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Link>
            <Link
              href="/donation-guide"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:text-rose-700"
            >
              Donation guide
            </Link>
          </div>
          <p className="mt-5 text-[11px] leading-relaxed text-slate-400">
            Public pages you visited while online may still open from your browser cache.
          </p>
        </div>
      </div>
    </div>
  );
}
