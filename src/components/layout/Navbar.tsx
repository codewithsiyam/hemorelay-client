"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Languages, LayoutDashboard, LogOut, Menu, Moon, Sun, X } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { usePreferences } from "@/features/preferences/PreferencesProvider";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const { lang, theme, toggleLang, toggleTheme, t } = usePreferences();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    setMobileOpen(false);
    toast.success("Logged out successfully");
    router.push("/");
  };

  const navLinkClass = (href: string) =>
    cn(
      "text-sm font-medium transition-colors hover:text-rose-700",
      pathname === href ? "text-rose-700 font-semibold" : "text-slate-700"
    );

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/hemorelay-emblem.svg"
            alt="HEMORELAY Emblem"
            className="h-9 w-9 shrink-0"
          />
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight">
              <span className="text-[#14243A]">HEMO</span>
              <span className="text-[#D71920]">RELAY</span>
            </span>
            <span className="hidden text-[11px] font-medium text-[#667085] sm:block">
              Connecting Donors. Delivering Hope.
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/" className={navLinkClass("/")}>
            {t("Home", "হোম")}
          </Link>
          <Link href="/donation-requests" className={navLinkClass("/donation-requests")}>
            {t("Donation Requests", "রক্তের আবেদন")}
          </Link>
          <Link href="/search-donors" className={navLinkClass("/search-donors")}>
            {t("Search Donors", "রক্তদাতা খুঁজুন")}
          </Link>
          {user && (
            <Link href="/dashboard/funding" className={navLinkClass("/dashboard/funding")}>
              {t("Funding", "ফান্ডিং")}
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleLang}
            title="Switch Language"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Languages className="h-3.5 w-3.5" />
            {lang === "en" ? "বাংলা" : "EN"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {loading ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-100" />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                {user.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-700 text-xs font-bold text-white">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[120px] truncate">{user.name}</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-xs font-semibold text-slate-900">{user.name}</p>
                    <p className="truncate text-[11px] text-slate-500 capitalize">{user.role}</p>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-800"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link href="/" onClick={() => setMobileOpen(false)} className={navLinkClass("/")}>
              Home
            </Link>
            <Link
              href="/donation-requests"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass("/donation-requests")}
            >
              Donation Requests
            </Link>
            <Link
              href="/search-donors"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass("/search-donors")}
            >
              Search Donors
            </Link>
            {user ? (
              <>
                <Link
                  href="/dashboard/funding"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass("/dashboard/funding")}
                >
                  Funding
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-center text-sm font-semibold text-white"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-slate-700"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg bg-rose-700 px-4 py-2 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
