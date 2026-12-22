"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import { useAuth } from "@/features/auth/AuthProvider";
import { cn } from "@/lib/utils";
import type { NotificationItem } from "@/types";
import { toast } from "sonner";

function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diffSeconds = Math.round((Date.now() - then) / 1000);
  if (diffSeconds < 45) return "Just now";
  if (diffSeconds < 3600) return `${Math.round(diffSeconds / 60)} min ago`;
  if (diffSeconds < 86400) return `${Math.round(diffSeconds / 3600)} hr ago`;
  if (diffSeconds < 86400 * 7) return `${Math.round(diffSeconds / 86400)} d ago`;
  return new Date(iso).toLocaleDateString();
}

export function NotificationBell({ variant = "sidebar" }: { variant?: "sidebar" | "icon" }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [shake, setShake] = useState(false);
  const prevUnreadRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number; width: number } | null>(
    null
  );
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ items: NotificationItem[]; unreadCount: number }>(
        "/api/notifications",
        { requireAuth: true }
      );
      setItems(res.items);
      setUnreadCount(res.unreadCount);
      // A new unread alert arrived since the last poll: shake the bell once.
      if (prevUnreadRef.current !== null && res.unreadCount > prevUnreadRef.current) {
        setShake(true);
        if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = window.setTimeout(() => setShake(false), 1600);
      }
      prevUnreadRef.current = res.unreadCount;
    } catch {
      // Background polling errors should not interrupt the dashboard
    }
  }, []);

  useEffect(
    () => () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    },
    []
  );

  useEffect(() => {
    const initial = window.setTimeout(() => {
      void load();
    }, 0);
    const timer = window.setInterval(() => {
      void load();
    }, 30000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [load]);

  // Load fresh data whenever the panel is opened
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [open, load]);

  // Position, outside click, and Escape handling for the portalled panel
  useEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.min(340, window.innerWidth - 16);
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      const top = Math.min(rect.bottom + 8, window.innerHeight - 120);
      setPosition({ top, left, width });
    };
    updatePosition();

    const onPointerDown = (event: MouseEvent) => {
      const node = event.target as Node;
      if (buttonRef.current?.contains(node) || panelRef.current?.contains(node)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const markAllRead = async () => {
    const previousItems = items;
    const previousUnread = unreadCount;
    const now = new Date().toISOString();
    setUnreadCount(0);
    setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? now })));
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH", requireAuth: true });
    } catch (err) {
      setItems(previousItems);
      setUnreadCount(previousUnread);
      toast.error(err instanceof Error ? err.message : "Could not mark notifications as read");
    }
  };

  const markOneRead = async (item: NotificationItem) => {
    if (item.readAt) return;
    const readAt = new Date().toISOString();
    setItems((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, readAt } : n))
    );
    setUnreadCount((count) => Math.max(0, count - 1));
    try {
      await apiFetch(`/api/notifications/${encodeURIComponent(item.id)}/read`, {
        method: "PATCH",
        requireAuth: true,
      });
    } catch (err) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, readAt: null } : n))
      );
      setUnreadCount((count) => count + 1);
      toast.error(err instanceof Error ? err.message : "Could not mark notification as read");
    }
  };

  const notificationsHref =
    user?.role === "admin" || user?.role === "volunteer"
      ? "/dashboard/all-blood-donation-request"
      : "/dashboard/my-donation-requests";

  // Only allow same-site relative paths supplied by the API; anything else falls back.
  const notificationHref = (link: string | null | undefined) =>
    link && link.startsWith("/") && !link.startsWith("//") ? link : notificationsHref;

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={
          unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="notification-panel"
        className={
          variant === "icon"
            ? "relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
            : "flex w-full items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
        }
      >
        <Bell
          className={cn(
            "h-4 w-4",
            variant === "icon" ? "text-rose-600" : "text-rose-400",
            shake && "animate-bell"
          )}
          aria-hidden="true"
        />
        {variant === "sidebar" && <span>Notifications</span>}
        {unreadCount > 0 &&
          (variant === "icon" ? (
            <span
              key={unreadCount}
              className="animate-badge-pop absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold leading-none text-white tabular-nums"
              aria-hidden="true"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          ) : (
            <span
              key={unreadCount}
              className="animate-badge-pop ml-auto rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          ))}
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={panelRef}
            id="notification-panel"
            role="dialog"
            aria-label="Recent notifications"
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              width: position?.width ?? 340,
            }}
            className="fixed z-[75] overflow-hidden rounded-2xl border border-slate-200 bg-white text-xs text-slate-700 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
              <span className="text-sm font-bold text-slate-900">Recent Alerts</span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-50"
                >
                  <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Mark all read
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <p className="px-4 py-8 text-center text-slate-500">
                You have no notifications yet.
              </p>
            ) : (
              <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto thin-scrollbar">
                {items.map((n) => (
                  <li key={n.id}>
                    <Link
                      href={notificationHref(n.link)}
                      onClick={() => {
                        void markOneRead(n);
                        setOpen(false);
                      }}
                      className={cn(
                        "block w-full px-4 py-3 text-left transition hover:bg-slate-50",
                        !n.readAt && "bg-rose-50/60"
                      )}
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-semibold text-slate-900">
                          {!n.readAt && (
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600"
                              aria-label="Unread"
                            />
                          )}
                          {n.title}
                        </span>
                        <span className="shrink-0 text-[10px] text-slate-400">
                          {formatRelativeTime(n.createdAt)}
                        </span>
                      </span>
                      <span className="mt-1 block leading-relaxed text-slate-600">
                        {n.message}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <div className="border-t border-slate-100 p-2">
              <Link
                href={notificationsHref}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2 text-center text-[11px] font-semibold text-rose-700 transition hover:bg-rose-50"
              >
                View related requests
              </Link>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
