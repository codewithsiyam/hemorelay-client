import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-3 md:col-span-2">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/hemorelay-emblem.svg" alt="HEMORELAY" className="h-9 w-9" />
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                HEMO<span className="text-[#D71920]">RELAY</span>
              </span>
              <p className="text-[11px] text-slate-400">Connecting Donors. Delivering Hope.</p>
            </div>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-400">
            Connecting voluntary blood donors with patients across all 64 districts of Bangladesh.
            Built with transparent workflows, role-based coordination, and donor privacy in mind.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Platform</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/donation-requests" className="hover:text-white">
                Pending Requests
              </Link>
            </li>
            <li>
              <Link href="/search-donors" className="hover:text-white">
                Search Donors
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-white">
                Join as a Donor
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-white">
                Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Connect</h3>
          <p className="mt-3 text-sm text-slate-400">Emergency & Community Support</p>
          <div className="mt-4 flex items-center gap-3">
            {/* Current X Brand Mark (not old Twitter bird) */}
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow HEMORELAY on X"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © 2026 HEMORELAY. All rights reserved.
      </div>
    </footer>
  );
}
