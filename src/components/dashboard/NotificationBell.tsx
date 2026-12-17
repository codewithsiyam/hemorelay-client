"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import type { NotificationItem } from "@/types";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ items: NotificationItem[]; unreadCount: number }>(
        "/api/notifications",
        { requireAuth: true }
      );
      setItems(res.items);
      setUnreadCount(res.unreadCount);
    } catch {
      // ignore background poll errors
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [load]);

  const markAllRead = async () => {
    await apiFetch("/api/notifications/read-all", { method: "PATCH", requireAuth: true }).catch(
      () => {}
    );
    setUnreadCount(0);
    setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })));
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
      >
        <Bell className="h-4 w-4 text-rose-400" />
        <span>Notifications</span>
        {unreadCount > 0 && (
          <span className="ml-auto rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="mt-2 max-h-72 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-2 text-xs text-slate-200 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 px-2 pb-2">
            <span className="font-semibold text-white">Recent Alerts</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="px-2 py-4 text-center text-slate-400">No notifications yet.</p>
          ) : (
            <div className="mt-1 space-y-1.5">
              {items.map((n) => (
                <div
                  key={n.id}
                  className={
                    n.readAt
                      ? "rounded-lg p-2 text-slate-400"
                      : "rounded-lg bg-slate-800/90 p-2 text-slate-100"
                  }
                >
                  <p className="font-semibold">{n.title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-300">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
