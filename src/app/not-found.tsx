import Link from "next/link";
import { ArrowLeft, Droplet, Search } from "lucide-react";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-16 text-center"
    >
      <Link href="/" className="inline-flex items-center gap-2.5" aria-label="HEMORELAY home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/hemorelay-emblem.svg" alt="" className="h-11 w-11" />
        <span className="text-xl font-extrabold tracking-tight text-slate-900">
          HEMO<span className="text-rose-700">RELAY</span>
        </span>
      </Link>

      <p className="mt-10 text-7xl font-black tracking-tight text-rose-700 sm:text-8xl">404</p>
      <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        This page could not be found
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
        The link may be outdated or the page may have moved. Head back home to find blood donation
        requests or search for donors near you.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-rose-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
        <Link
          href="/donation-requests"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <Droplet className="h-4 w-4 text-rose-700" aria-hidden="true" />
          Pending Requests
        </Link>
        <Link
          href="/search-donors"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <Search className="h-4 w-4 text-rose-700" aria-hidden="true" />
          Search Donors
        </Link>
      </div>
    </main>
  );
}
