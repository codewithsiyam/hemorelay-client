"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCheck,
  Loader2,
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api/client";
import { API_BASE_URL, getAuthToken } from "@/lib/auth/auth-client";
import { cn } from "@/lib/utils";
import type { RequestMessage } from "@/types";

interface RequestChatProps {
  requestId: string;
  currentUserId: string;
  isStaff?: boolean;
  className?: string;
}

// Server-Sent Events push new messages instantly; this slower poll stays as a safety net
// for proxies that buffer streams.
const POLL_MS = 15000;
const MAX_LENGTH = 1000;

function dayLabel(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const same = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  if (same(d, today)) return "Today";
  if (same(d, yesterday)) return "Yesterday";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function RequestChat({
  requestId,
  currentUserId,
  isStaff = false,
  className,
}: RequestChatProps) {
  const [messages, setMessages] = useState<RequestMessage[]>([]);
  const [canSend, setCanSend] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const listRef = useRef<HTMLDivElement | null>(null);
  const nearBottomRef = useRef(true);
  const lastCountRef = useRef(0);
  const inFlightRef = useRef(false);

  const load = useCallback(
    async (opts: { silent?: boolean } = {}) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      try {
        const res = await apiFetch<{ messages: RequestMessage[]; canSend: boolean }>(
          `/api/donation-requests/${requestId}/messages`,
          { requireAuth: true }
        );
        setMessages(res.messages);
        setCanSend(res.canSend);
        setError("");
      } catch (err) {
        if (!opts.silent) {
          setError(err instanceof Error ? err.message : "Unable to load messages");
        }
      } finally {
        inFlightRef.current = false;
        setLoading(false);
      }
    },
    [requestId]
  );

  // The parent keys this component by request id, so state is fresh per request.
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const mergeIncoming = useCallback((incoming: RequestMessage[]) => {
    if (incoming.length === 0) return;
    setMessages((prev) => {
      const seen = new Set(prev.map((m) => m.id));
      const fresh = incoming.filter((m) => m.id && !seen.has(m.id));
      if (fresh.length === 0) return prev;
      return [...prev, ...fresh].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    });
  }, []);

  // Fallback polling: only while the tab is visible.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load({ silent: true });
    }, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void load({ silent: true });
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  // Instant delivery via Server-Sent Events. fetch() is used instead of EventSource so the
  // Authorization header is sent; the connection auto-reconnects when the server closes it.
  useEffect(() => {
    let cancelled = false;
    let controller: AbortController | null = null;
    let retryTimer: number | undefined;
    let buffer = "";

    const connect = async () => {
      if (cancelled) return;
      if (document.visibilityState !== "visible") {
        retryTimer = window.setTimeout(() => void connect(), 4000);
        return;
      }
      controller = new AbortController();
      try {
        const token = await getAuthToken();
        const res = await fetch(`${API_BASE_URL}/api/donation-requests/${requestId}/messages/stream`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          credentials: "include",
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error("stream-unavailable");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        buffer = "";
        while (!cancelled) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let sep = buffer.indexOf("\n\n");
          while (sep !== -1) {
            const frame = buffer.slice(0, sep);
            buffer = buffer.slice(sep + 2);
            sep = buffer.indexOf("\n\n");
            const data = frame
              .split("\n")
              .filter((line) => line.startsWith("data:"))
              .map((line) => line.slice(5).trim())
              .join("\n");
            if (data && data !== "{}") {
              try {
                mergeIncoming([JSON.parse(data) as RequestMessage]);
              } catch {
                // Ignore malformed frames; polling will reconcile.
              }
            }
          }
        }
      } catch {
        // Aborted or network error: retry shortly.
      }
      if (!cancelled) retryTimer = window.setTimeout(() => void connect(), 2500);
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") void load({ silent: true });
    };
    document.addEventListener("visibilitychange", onVisible);
    void connect();
    return () => {
      cancelled = true;
      controller?.abort();
      if (retryTimer) window.clearTimeout(retryTimer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [requestId, load, mergeIncoming]);

  // Keep the newest message in view when new messages arrive (if the reader is at the bottom).
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    if (lastCountRef.current === 0 || nearBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
    lastCountRef.current = messages.length;
  }, [messages.length]);

  const onScroll = () => {
    const el = listRef.current;
    if (!el) return;
    nearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const send = async () => {
    const body = draft.trim();
    if (!body || sending || !canSend) return;
    if (body.length > MAX_LENGTH) {
      toast.error(`Message is too long (max ${MAX_LENGTH} characters).`);
      return;
    }
    setSending(true);
    try {
      const res = await apiFetch<{ message: RequestMessage }>(
        `/api/donation-requests/${requestId}/messages`,
        {
          method: "POST",
          requireAuth: true,
          body: JSON.stringify({ body }),
        }
      );
      setDraft("");
      nearBottomRef.current = true;
      mergeIncoming([res.message]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Message could not be sent");
    } finally {
      setSending(false);
    }
  };

  const grouped = useMemo(() => {
    const out: Array<{ day: string; items: RequestMessage[] }> = [];
    for (const m of messages) {
      const day = dayLabel(m.createdAt);
      const last = out[out.length - 1];
      if (last && last.day === day) last.items.push(m);
      else out.push({ day, items: [m] });
    }
    return out;
  }, [messages]);

  return (
    <section
      aria-label="Private coordination chat"
      className={cn(
        "relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm",
        className
      )}
    >
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#172B4D] via-[#1b345c] to-[#243f6b] px-5 py-4 text-white">
        <div
          className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#D7193F]/30 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-rose-200 ring-1 ring-white/15">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold tracking-tight sm:text-base">
                Private coordination
              </h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-300">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Between requester &amp; assigned donor only
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200 ring-1 ring-emerald-300/25">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-300 motion-safe:animate-ping" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-300" />
              </span>
              Live
            </span>
            {isStaff && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-200 ring-1 ring-white/15">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Staff view
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Thread */}
      <div
        ref={listRef}
        onScroll={onScroll}
        className="max-h-[360px] min-h-[190px] space-y-4 overflow-y-auto px-4 py-4 sm:px-5"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.16) 1px, transparent 0)",
          backgroundSize: "18px 18px",
        }}
      >
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs font-medium text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-rose-600" aria-hidden="true" />
            Loading conversation…
          </div>
        ) : error ? (
          <div className="mx-auto max-w-xs rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-center text-xs text-rose-800">
            {error}
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                void load();
              }}
              className="mt-2 block w-full rounded-lg bg-rose-700 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-rose-800"
            >
              Try again
            </button>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-700 ring-1 ring-rose-100">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-extrabold text-slate-900">No messages yet</p>
            <p className="mt-1 max-w-[280px] text-xs leading-relaxed text-slate-500">
              {canSend
                ? "Share the ward, floor, or a good time to meet so the donation goes smoothly."
                : "Messages between the requester and the assigned donor will appear here."}
            </p>
          </div>
        ) : (
          grouped.map((group) => (
            <div key={group.day} className="space-y-2.5">
              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 ring-1 ring-slate-200">
                  {group.day}
                </span>
                <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
              </div>
              {group.items.map((m) => {
                const mine = m.senderId === currentUserId;
                return (
                  <div
                    key={m.id}
                    className={cn("flex flex-col", mine ? "items-end" : "items-start")}
                  >
                    {!mine && (
                      <span className="mb-1 flex items-center gap-1.5 pl-1 text-[11px] font-semibold text-slate-600">
                        {m.senderName}
                        <span
                          className={cn(
                            "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide",
                            m.senderRole === "donor"
                              ? "bg-rose-50 text-rose-700"
                              : m.senderRole === "admin"
                                ? "bg-slate-100 text-slate-600"
                                : "bg-sky-50 text-sky-700"
                          )}
                        >
                          {m.senderRole === "donor" ? (
                            <Stethoscope className="h-2.5 w-2.5" aria-hidden="true" />
                          ) : (
                            <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
                          )}
                          {m.senderRole === "donor"
                            ? "Donor"
                            : m.senderRole === "volunteer"
                              ? "Volunteer"
                              : m.senderRole}
                        </span>
                      </span>
                    )}
                    <div
                      className={cn(
                        "max-w-[85%] whitespace-pre-wrap break-words px-3.5 py-2 text-sm leading-relaxed shadow-sm sm:max-w-[75%]",
                        mine
                          ? "rounded-2xl rounded-br-md bg-gradient-to-br from-[#D7193F] to-rose-700 text-white shadow-rose-700/20"
                          : "rounded-2xl rounded-bl-md border border-slate-200 bg-white text-slate-800"
                      )}
                    >
                      {m.body}
                    </div>
                    <span
                      className={cn(
                        "mt-1 flex items-center gap-1 px-1 text-[10px] text-slate-400",
                        mine ? "pr-1" : "pl-1"
                      )}
                    >
                      {timeLabel(m.createdAt)}
                      {mine && <CheckCheck className="h-3 w-3 text-emerald-500" aria-hidden="true" />}
                    </span>
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>

      {/* Composer */}
      {canSend ? (
        <form
          className="border-t border-slate-200 bg-slate-50/70 p-3 sm:p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void send();
          }}
        >
          <div className="flex items-end gap-2">
            <label htmlFor="request-chat-input" className="sr-only">
              Write a coordination message
            </label>
            <textarea
              id="request-chat-input"
              rows={1}
              value={draft}
              maxLength={MAX_LENGTH}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send();
                }
              }}
              placeholder="Write a message…"
              className="max-h-28 min-h-[42px] flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-4 focus:ring-rose-500/10"
            />
            <button
              type="submit"
              disabled={!draft.trim() || sending}
              className="group inline-flex h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D7193F] to-rose-700 px-4 text-sm font-semibold text-white shadow-lg shadow-rose-700/25 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              )}
              <span className="hidden sm:inline">{sending ? "Sending" : "Send"}</span>
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">
                Enter to send · Shift+Enter for a new line. Never share passwords or OTPs.
              </span>
              <span className="sm:hidden">Never share passwords or OTPs.</span>
            </span>
            {draft.length > 800 && (
              <span className={cn(draft.length >= MAX_LENGTH && "font-semibold text-rose-700")}>
                {draft.length}/{MAX_LENGTH}
              </span>
            )}
          </div>
        </form>
      ) : (
        !error &&
        !loading && (
          <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50/70 px-4 py-3 text-[11px] text-slate-500">
            <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
            {isStaff && messages.length > 0
              ? "Staff can read this conversation for safety and moderation; only the requester and assigned donor can send messages."
              : "Only the requester and the assigned donor can send messages here."}
          </div>
        )
      )}
    </section>
  );
}
