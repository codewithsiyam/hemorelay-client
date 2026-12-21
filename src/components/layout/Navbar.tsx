"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarHeart,
  Droplet,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { useAuth } from "@/features/auth/AuthProvider";
import { usePreferences } from "@/features/preferences/PreferencesProvider";
import { Logo } from "@/components/brand/Logo";
import { CommandTrigger } from "@/components/command/CommandPalette";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/search-donors", label: "Search Donors" },
  { href: "/donation-guide", label: "Donation Guide" },
  { href: "/blood-drives", label: "Blood Drives" },
];

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = usePreferences();
  const reduceMotion = useReducedMotion();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close user dropdown on outside click or Escape
  useEffect(() => {
    if (!dropdownOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [dropdownOpen]);

  // Close mobile drawer + dropdown when navigating
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMobileOpen(false);
      setDropdownOpen(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    setMobileOpen(false);
    toast.success("Logged out successfully");
    router.push("/");
  };

  const navLinkClass = (href: string) =>
    cn(
      "relative whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors hover:bg-slate-100 hover:text-rose-700",
      isActivePath(pathname, href) ? "font-semibold text-rose-700" : "text-slate-700"
    );

  const activeUnderline = (href: string) =>
    isActivePath(pathname, href) ? (
      <m.span
        layoutId="nav-active-underline"
        className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-rose-600"
        transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
        aria-hidden="true"
      />
    ) : null;

  const mobileLinkClass = (href: string) =>
    cn(
      "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
      isActivePath(pathname, href)
        ? "bg-rose-50 font-semibold text-rose-700"
        : "text-slate-700 hover:bg-slate-50"
    );

  const ThemeIcon = theme === "dark" ? Sun : Moon;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center" aria-label="HEMORELAY home">
          <Logo variant="horizontal" priority className="brand-logo-plate h-9 w-auto sm:h-10" />
        </Link>

        {/* Desktop nav: only from lg so links never wrap at 768–1024px */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {PUBLIC_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActivePath(pathname, link.href) ? "page" : undefined}
              className={navLinkClass(link.href)}
            >
              {link.label}
              {activeUnderline(link.href)}
            </Link>
          ))}
          {user && (
            <Link
              href="/dashboard/funding"
              aria-current={isActivePath(pathname, "/dashboard/funding") ? "page" : undefined}
              className={navLinkClass("/dashboard/funding")}
            >
              Funding
              {activeUnderline("/dashboard/funding")}
            </Link>
          )}
        </nav>

        {/* Right actions */}
        <div className="hidden items-center gap-2 lg:flex">
          <CommandTrigger />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-100"
          >
            <ThemeIcon className="h-4 w-4" />
          </button>

          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-full bg-slate-100" aria-hidden="true" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                aria-controls="navbar-user-menu"
                className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 text-sm font-medium text-slate-800 transition hover:bg-slate-100"
              >
                {user.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatar}
                    alt=""
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-700 text-xs font-bold text-white">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[130px] truncate">{user.name}</span>
              </button>

              {dropdownOpen && (
                <div
                  id="navbar-user-menu"
                  role="menu"
                  className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
                >
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-xs font-semibold text-slate-900">{user.name}</p>
                    <p className="truncate text-[11px] capitalize text-slate-500">
                      {user.role} · {user.email}
                    </p>
                  </div>
                  <Link
                    href="/dashboard"
                    role="menuitem"
                    onClick={() => setDropdownOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    role="menuitem"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    <Droplet className="h-4 w-4" />
                    My Profile
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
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
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile / tablet controls */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <CommandTrigger compact />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
          >
            <ThemeIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen((open) => !open)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            id="mobile-nav"
            initial={reduceMotion ? false : { opacity: 0, y: -14, scaleY: 0.96 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scaleY: 0.97 }}
            transition={
              reduceMotion ? { duration: 0.01 } : { type: "spring", stiffness: 380, damping: 30, mass: 0.7 }
            }
            style={{ transformOrigin: "top center" }}
            className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden"
          >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {PUBLIC_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActivePath(pathname, link.href) ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
                className={mobileLinkClass(link.href)}
              >
                {link.href === "/donation-requests" ? (
                  <Droplet className="h-4 w-4" />
                ) : link.href === "/search-donors" ? (
                  <Search className="h-4 w-4" />
                ) : link.href === "/donation-guide" ? (
                  <BookOpen className="h-4 w-4" />
                ) : link.href === "/blood-drives" ? (
                  <CalendarHeart className="h-4 w-4" />
                ) : null}
                {link.label}
              </Link>
            ))}
            {user && (
              <>
                <Link
                  href="/dashboard/funding"
                  onClick={() => setMobileOpen(false)}
                  className={mobileLinkClass("/dashboard/funding")}
                >
                  <HandCoins className="h-4 w-4" />
                  Funding
                </Link>
                <div className="my-2 border-t border-slate-100" />
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
                  {user.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-700 text-sm font-bold text-white">
                      {user.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                    <p className="truncate text-xs capitalize text-slate-500">
                      {user.role} · {user.email}
                    </p>
                  </div>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Go to Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            )}
          </nav>
          {!user && !loading && (
            <div className="mt-3 flex gap-2">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-700"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-xl bg-rose-700 px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Register
              </Link>
            </div>
          )}
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
