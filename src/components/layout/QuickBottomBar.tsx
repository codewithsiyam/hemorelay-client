"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Droplet, Search, LayoutDashboard, LogIn } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Mobile quick bottom bar for public pages: Home / Requests / Search /
 * Dashboard shortcut. Hidden on >= md screens and in print.
 */
export function QuickBottomBar() {
  const pathname = usePathname();
  const { user, loading } = useAuth();

  const items = [
    { href: "/", label: "Home", icon: Home },
    { href: "/donation-requests", label: "Requests", icon: Droplet },
    { href: "/search-donors", label: "Search", icon: Search },
    user
      ? { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }
      : {
          href: loading ? "/login" : "/login?next=%2Fdashboard",
          label: loading ? "Account" : "Sign In",
          icon: loading ? LayoutDashboard : LogIn,
        },
  ];

  return (
    <nav
      data-quick-bar
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-16px_rgba(15,23,42,0.35)] backdrop-blur md:hidden print:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.label}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "press relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-2 py-2 text-[11px] font-semibold transition-colors",
                  active ? "text-rose-700" : "text-slate-500 hover:text-slate-800"
                )}
              >
                {active && (
                  <span
                    className="absolute inset-x-5 top-0 h-0.5 animate-badge-pop rounded-full bg-rose-600"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={cn("h-5 w-5", active && "animate-dot-pop")}
                  strokeWidth={active ? 2.4 : 1.9}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
