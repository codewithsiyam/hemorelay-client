import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-[#14243A] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Brand Column */}
        <div className="space-y-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/hemorelay-emblem.svg" alt="HEMORELAY" className="h-10 w-10" />
            <div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                HEMO<span className="text-[#D71920]">RELAY</span>
              </span>
              <p className="text-[11px] font-medium text-slate-400">
                Connecting Donors. Delivering Hope.
              </p>
            </div>
          </Link>
          <p className="text-sm leading-relaxed text-slate-400">
            Bangladesh&apos;s human-centered blood donation &amp; donor management platform across
            all 64 districts and 495 upazilas.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Role-Based Coordination
          </div>
        </div>

        {/* Platform Links */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-white">Platform</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/" className="transition hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link href="/donation-requests" className="transition hover:text-white">
                Pending Donation Requests
              </Link>
            </li>
            <li>
              <Link href="/search-donors" className="transition hover:text-white">
                Search Donors
              </Link>
            </li>
            <li>
              <Link href="/dashboard/funding" className="transition hover:text-white">
                Community Funding
              </Link>
            </li>
          </ul>
        </div>

        {/* Get Involved */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-white">Get Involved</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/register" className="transition hover:text-white">
                Join as a Donor
              </Link>
            </li>
            <li>
              <Link href="/login" className="transition hover:text-white">
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/dashboard/create-donation-request" className="transition hover:text-white">
                Post Blood Request
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="transition hover:text-white">
                Donor Dashboard
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact & Social */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-white">
            Support &amp; Connect
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#D71920]" />
              Dhaka, Bangladesh
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#D71920]" />
              Emergency Helpline
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#D71920]" />
              support@hemorelay.org
            </li>
          </ul>

          <div className="mt-5 flex items-center gap-2.5">
            {/* Current X Brand Mark (per Assignment 10 requirement) */}
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow HEMORELAY on X"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-300 transition hover:border-[#D71920] hover:bg-[#D71920] hover:text-white"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow HEMORELAY on Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-300 transition hover:border-[#D71920] hover:bg-[#D71920] hover:text-white"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
              </svg>
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow HEMORELAY on LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-300 transition hover:border-[#D71920] hover:bg-[#D71920] hover:text-white"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#0f1c2e]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 HEMORELAY. All rights reserved.</p>
          <p>Connecting Donors. Delivering Hope.</p>
        </div>
      </div>
    </footer>
  );
}
