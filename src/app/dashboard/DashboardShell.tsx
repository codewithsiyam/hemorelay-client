"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarHeart,
  Flag,
  Droplet,
  HandCoins,
  Home,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  PlusCircle,
  ShieldAlert,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { BrandLoader } from "@/components/brand/BrandLoader";
import { Logo } from "@/components/brand/Logo";
import { CommandTrigger } from "@/components/command/CommandPalette";
import { PageTransition } from "@/components/motion/PageTransition";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
    }
  }, [loading, user, pathname, router]);

  // Close the mobile drawer with Escape
  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  // Close the drawer whenever the route changes
  useEffect(() => {
    const timer = window.setTimeout(() => setSidebarOpen(false), 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  if (loading || !user) {
    return <BrandLoader label="Checking your session" />;
  }

  const navItems = [
    {
      href: "/dashboard",
      label: "Dashboard Home",
      icon: LayoutDashboard,
      roles: ["donor", "volunteer", "admin"],
    },
    {
      href: "/dashboard/profile",
      label: "My Profile",
      icon: UserCircle,
      roles: ["donor", "volunteer", "admin"],
    },
    {
      href: "/dashboard/my-donation-requests",
      label: "My Donation Requests",
      icon: ListChecks,
      roles: ["donor", "admin"],
    },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Request",
      icon: PlusCircle,
      roles: ["donor", "admin"],
    },
    {
      href: "/dashboard/all-users",
      label: "All Users",
      icon: Users,
      roles: ["admin"],
    },
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Blood Requests",
      icon: Droplet,
      roles: ["admin", "volunteer"],
    },
    {
      href: "/dashboard/contact-messages",
      label: "Contact Messages",
      icon: Inbox,
      roles: ["admin"],
    },
    {
      href: "/dashboard/reports",
      label: "Reports & Moderation",
      icon: Flag,
      roles: ["admin"],
    },
    {
      href: "/dashboard/blood-drives",
      label: "Blood Drives",
      icon: CalendarHeart,
      roles: ["admin"],
    },
    {
      href: "/dashboard/audit-logs",
      label: "Audit Logs",
      icon: ShieldAlert,
      roles: ["admin"],
    },
    {
      href: "/dashboard/funding",
      label: "Funding",
      icon: HandCoins,
      roles: ["donor", "volunteer", "admin"],
    },
  ].filter((item) => item.roles.includes(user.role));

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out");
    router.push("/");
  };

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          tabIndex={-1}
          className="fixed inset-0 z-40 cursor-default bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar (sidebar-based dashboard per assignment requirement) */}
      <aside
        id="dashboard-sidebar"
        aria-label="Dashboard navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-slate-200 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <Link href="/" className="flex items-center gap-2.5" aria-label="HEMORELAY home">
            <span className="brand-plate flex h-10 w-10 shrink-0 items-center justify-center rounded-xl p-1.5 shadow-sm">
              <Logo variant="emblem" decorative className="h-full w-auto" />
            </span>
            <span className="flex flex-col">
              <span className="text-base font-extrabold leading-none tracking-tight text-white">
                HEMO<span className="text-rose-400">RELAY</span>
              </span>
              <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Blood Donation Network
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-900 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Identity */}
        <div className="border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-3">
            {user.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatar}
                alt=""
                className="h-10 w-10 rounded-full object-cover ring-2 ring-slate-800"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-700 text-sm font-bold text-white">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="truncate text-xs capitalize text-rose-300">
                {user.role} Â· {user.bloodGroup}
              </p>
            </div>
          </div>
          {user.status === "blocked" && (
            <p className="mt-3 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-medium text-rose-200">
              Your account is blocked. You can still browse public pages, but account actions are disabled until an administrator unblocks you.
            </p>
          )}
        </div>

        {/* Notification Bell + command palette trigger */}
        <div className="space-y-2 border-b border-slate-800 px-3 py-3">
          <NotificationBell />
          <CommandTrigger className="w-full justify-center border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600 hover:bg-slate-800 hover:text-white" />
        </div>

        {/* Navigation Links */}
        <nav aria-label="Dashboard" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-rose-700 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-slate-800 p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-white"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-rose-400 hover:bg-slate-900 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Sidebar Toggle Bar */}
        <div className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 lg:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/dashboard"
              aria-label="HEMORELAY dashboard home"
              className="brand-plate flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 p-1"
            >
              <Logo variant="emblem" decorative className="h-full w-auto" />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard navigation"
              aria-expanded={sidebarOpen}
              aria-controls="dashboard-sidebar"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              Menu
            </button>
          </div>
          <span className="min-w-0 flex-1 truncate text-right text-sm font-bold text-slate-900">
            {user.name}
            <span className="ml-1.5 font-medium capitalize text-slate-500">Â· {user.role}</span>
          </span>
          <NotificationBell variant="icon" />
          <CommandTrigger compact className="sm:hidden" />
        </div>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
