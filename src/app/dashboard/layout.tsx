"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Droplet,
  HandCoins,
  Home,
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
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
    }
  }, [loading, user, pathname, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-rose-700 border-t-transparent" />
      </div>
    );
  }

  const navItems = [
    { href: "/dashboard", label: "Dashboard Home", icon: LayoutDashboard, roles: ["donor", "volunteer", "admin"] },
    { href: "/dashboard/profile", label: "My Profile", icon: UserCircle, roles: ["donor", "volunteer", "admin"] },
    { href: "/dashboard/my-donation-requests", label: "My Donation Requests", icon: ListChecks, roles: ["donor", "admin"] },
    { href: "/dashboard/create-donation-request", label: "Create Request", icon: PlusCircle, roles: ["donor", "admin"] },
    { href: "/dashboard/all-users", label: "All Users", icon: Users, roles: ["admin"] },
    { href: "/dashboard/all-blood-donation-request", label: "All Blood Requests", icon: Droplet, roles: ["admin", "volunteer"] },
    { href: "/dashboard/audit-logs", label: "Audit Logs", icon: ShieldAlert, roles: ["admin"] },
    { href: "/dashboard/funding", label: "Funding", icon: HandCoins, roles: ["donor", "volunteer", "admin"] },
  ].filter((item) => item.roles.includes(user.role));

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out");
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar (Assignment Requirement: sidebar, not top navbar) */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-slate-200 transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <Link href="/" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/hemorelay-emblem.svg" alt="HEMORELAY" className="h-8 w-8" />
            <span className="text-base font-extrabold text-white">
              HEMO<span className="text-[#D71920]">RELAY</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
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
              <img src={user.avatar} alt={user.name} className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-700 text-sm font-bold text-white">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="text-xs capitalize text-rose-300">
                {user.role} · {user.bloodGroup}
              </p>
            </div>
          </div>
        </div>

        {/* Notification Bell */}
        <div className="border-b border-slate-800 px-3 py-3">
          <NotificationBell />
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-rose-700 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-3 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-white"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-rose-400 hover:bg-slate-900"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Sidebar Toggle Bar */}
        <div className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <span className="text-sm font-bold text-slate-900">Dashboard</span>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
