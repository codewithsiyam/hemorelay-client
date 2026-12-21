"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Command,
  Droplet,
  FilePlus2,
  HandCoins,
  Home,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogIn,
  PlusCircle,
  Search,
  ShieldAlert,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { BLOOD_GROUPS } from "@/data/bangladesh";
import { cn } from "@/lib/utils";

export const COMMAND_PALETTE_EVENT = "hemorelay:command";

interface CommandItem {
  id: string;
  label: string;
  hint?: string;
  keywords?: string;
  href: string;
  section: "Pages" | "Blood groups" | "Quick actions";
  icon: React.ComponentType<{ className?: string }>;
}

/** Open the command palette from anywhere (e.g. navbar search button). */
export function openCommandPalette() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(COMMAND_PALETTE_EVENT));
  }
}

function matches(item: CommandItem, query: string): boolean {
  if (!query) return true;
  const haystack = `${item.label} ${item.hint ?? ""} ${item.keywords ?? ""}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

/**
 * Command palette (Ctrl/Cmd + K): jump between pages, start a blood-group
 * donor search, or run quick actions. Fully keyboard operable (arrows, Enter,
 * Escape) and role-aware. Mounted once at the root layout.
 */
export function CommandPalette() {
  const { user } = useAuth();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const items = useMemo<CommandItem[]>(() => {
    const pages: CommandItem[] = [
      { id: "home", label: "Home", href: "/", section: "Pages", icon: Home, keywords: "hemorelay landing" },
      {
        id: "requests",
        label: "Pending Donation Requests",
        hint: "Browse open blood requests",
        href: "/donation-requests",
        section: "Pages",
        icon: Droplet,
        keywords: "emergency blood needed public",
      },
      {
        id: "search",
        label: "Search Donors",
        hint: "Find donors by blood group & district",
        href: "/search-donors",
        section: "Pages",
        icon: Search,
        keywords: "donor find district upazila",
      },
      {
        id: "guide",
        label: "Donation Guide",
        hint: "Eligibility, compatibility, preparation & aftercare",
        href: "/donation-guide",
        section: "Pages",
        icon: BookOpen,
        keywords: "faq eligibility compatibility",
      },
      ...(user
        ? ([
            {
              id: "dashboard",
              label: "Dashboard",
              hint: `${user.role} overview`,
              href: "/dashboard",
              section: "Pages",
              icon: LayoutDashboard,
              keywords: "overview home stats",
            },
            {
              id: "profile",
              label: "My Profile",
              href: "/dashboard/profile",
              section: "Pages",
              icon: UserCircle,
              keywords: "account donor card settings",
            },
            {
              id: "funding",
              label: "Community Funding",
              hint: "Support the platform",
              href: "/dashboard/funding",
              section: "Pages",
              icon: HandCoins,
              keywords: "donate money stripe receipt",
            },
            ...(user.role === "donor" || user.role === "admin"
              ? ([
                  {
                    id: "my-requests",
                    label: "My Donation Requests",
                    href: "/dashboard/my-donation-requests",
                    section: "Pages",
                    icon: ListChecks,
                    keywords: "my requests pledges claimed",
                  },
                  {
                    id: "create",
                    label: "Create Donation Request",
                    hint: "Post a blood request in 3 steps",
                    href: "/dashboard/create-donation-request",
                    section: "Pages",
                    icon: PlusCircle,
                    keywords: "new request post blood needed",
                  },
                ] satisfies CommandItem[])
              : []),
            ...(user.role === "admin"
              ? ([
                  {
                    id: "all-users",
                    label: "All Users",
                    href: "/dashboard/all-users",
                    section: "Pages",
                    icon: Users,
                    keywords: "admin manage donors volunteers",
                  },
                  {
                    id: "contact",
                    label: "Contact Messages",
                    href: "/dashboard/contact-messages",
                    section: "Pages",
                    icon: Inbox,
                    keywords: "admin inbox messages",
                  },
                  {
                    id: "audit",
                    label: "Audit Logs",
                    href: "/dashboard/audit-logs",
                    section: "Pages",
                    icon: ShieldAlert,
                    keywords: "admin history activity security",
                  },
                ] satisfies CommandItem[])
              : []),
            ...(user.role === "admin" || user.role === "volunteer"
              ? ([
                  {
                    id: "all-requests",
                    label: "All Blood Requests",
                    hint: "Manage and update request status",
                    href: "/dashboard/all-blood-donation-request",
                    section: "Pages",
                    icon: Droplet,
                    keywords: "admin volunteer edit done cancel",
                  },
                ] satisfies CommandItem[])
              : []),
          ] satisfies CommandItem[])
        : ([
            {
              id: "login",
              label: "Sign In",
              href: "/login",
              section: "Pages",
              icon: LogIn,
              keywords: "login account access",
            },
            {
              id: "register",
              label: "Register as a Donor",
              href: "/register",
              section: "Pages",
              icon: UserCircle,
              keywords: "signup join create account",
            },
          ] satisfies CommandItem[])),
    ];

    const bloodGroups: CommandItem[] = BLOOD_GROUPS.map((bg) => ({
      id: `bg-${bg}`,
      label: `${bg} donors`,
      hint: `Search the donor directory for ${bg}`,
      href: `/search-donors?bloodGroup=${encodeURIComponent(bg)}`,
      section: "Blood groups",
      icon: Droplet,
      keywords: "blood group donor search",
    }));

    const actions: CommandItem[] = [
      ...(user?.role !== "volunteer"
        ? [
            {
              id: "action-create",
              label: "Post an emergency blood request",
              href: "/dashboard/create-donation-request",
              section: "Quick actions" as const,
              icon: FilePlus2,
              keywords: "urgent need patient hospital",
            },
          ]
        : []),
      {
        id: "action-search",
        label: "Find compatible donors near me",
        href: "/search-donors",
        section: "Quick actions" as const,
        icon: Search,
        keywords: "donor location district",
      },
    ];
    if (user) {
      actions.push({
        id: "action-funding",
        label: "Open funding receipt & support",
        href: "/dashboard/funding",
        section: "Quick actions" as const,
        icon: HandCoins,
        keywords: "donate receipt",
      });
    }

    const all = [...pages, ...bloodGroups, ...actions];
    // De-duplicate destinations that only apply when signed in.
    if (user?.role === "volunteer") {
      return all.filter((item) => !/create/.test(item.href));
    }
    return all;
  }, [user]);

  const filtered = useMemo(() => items.filter((item) => matches(item, query)), [items, query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);

  // Global shortcut + open event
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => {
          if (!prev) {
            setQuery("");
            setActiveIndex(0);
          }
          return !prev;
        });
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    };
    const onOpen = () => {
      setQuery("");
      setActiveIndex(0);
      setOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(COMMAND_PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(COMMAND_PALETTE_EVENT, onOpen);
    };
  }, []);

  // Focus the search field whenever the palette opens
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // Keep the active row in view while arrowing through results
  useEffect(() => {
    if (!open) return;
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const go = useCallback(
    (item: CommandItem) => {
      close();
      router.push(item.href);
    },
    [close, router]
  );

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (filtered.length ? (index + 1) % filtered.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) =>
        filtered.length ? (index - 1 + filtered.length) % filtered.length : 0
      );
    } else if (event.key === "Enter" && filtered[activeIndex]) {
      event.preventDefault();
      go(filtered[activeIndex]);
    }
  };

  let lastSection = "";
  const showShortcuts = !query;

  return (
    <AnimatePresence>
      {open && (
        <m.div
          data-command-palette
          className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh] print:hidden"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <button
            type="button"
            aria-label="Close command palette"
            tabIndex={-1}
            onClick={close}
            className="absolute inset-0 cursor-default bg-slate-950/55 backdrop-blur-sm"
          />
          <m.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={reduceMotion ? false : { opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-4">
              <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="command-list"
                aria-activedescendant={filtered[activeIndex] ? `command-${filtered[activeIndex].id}` : undefined}
                aria-autocomplete="list"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Search pages, blood groups and quick actions…"
                className="h-14 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <kbd className="hidden shrink-0 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 sm:inline-block">
                ESC
              </kbd>
              <button
                type="button"
                onClick={close}
                aria-label="Close command palette"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 sm:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              ref={listRef}
              id="command-list"
              role="listbox"
              aria-label="Commands"
              className="max-h-[min(60vh,26rem)] overflow-y-auto p-2 thin-scrollbar"
            >
              {filtered.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-slate-500">
                  No commands match &ldquo;{query}&rdquo;. Try &ldquo;donors&rdquo;, &ldquo;O+&rdquo; or
                  &ldquo;requests&rdquo;.
                </p>
              ) : (
                filtered.map((item, index) => {
                  const showHeading = item.section !== lastSection;
                  lastSection = item.section;
                  const Icon = item.icon;
                  const active = index === activeIndex;
                  return (
                    <React.Fragment key={item.id}>
                      {showHeading && (
                        <p className="px-3 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                          {item.section}
                        </p>
                      )}
                      <button
                        type="button"
                        id={`command-${item.id}`}
                        data-index={index}
                        role="option"
                        aria-selected={active}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => go(item)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors",
                          active ? "bg-rose-50 text-rose-800" : "text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                            active
                              ? "border-rose-200 bg-white text-rose-700"
                              : "border-slate-200 bg-slate-50 text-slate-500"
                          )}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">{item.label}</span>
                          {item.hint && (
                            <span className="block truncate text-xs text-slate-500">{item.hint}</span>
                          )}
                        </span>
                        <ArrowRight
                          className={cn(
                            "h-4 w-4 shrink-0 transition-opacity",
                            active ? "opacity-100" : "opacity-0"
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    </React.Fragment>
                  );
                })
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Command className="h-3 w-3" aria-hidden="true" />
                <kbd className="rounded border border-slate-200 bg-white px-1 font-sans">↑</kbd>
                <kbd className="rounded border border-slate-200 bg-white px-1 font-sans">↓</kbd>
                to navigate ·{" "}
                <kbd className="rounded border border-slate-200 bg-white px-1 font-sans">Enter</kbd> to
                open
              </span>
              {showShortcuts && (
                <span className="hidden sm:inline">
                  Press{" "}
                  <kbd className="rounded border border-slate-200 bg-white px-1 font-sans">Ctrl</kbd>{" "}
                  +{" "}
                  <kbd className="rounded border border-slate-200 bg-white px-1 font-sans">K</kbd>{" "}
                  anywhere
                </span>
              )}
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Small trigger button for navbars: dispatches the open event and shows the
 * platform-aware keyboard shortcut label.
 */
export function CommandTrigger({ className, compact = false }: { className?: string; compact?: boolean }) {
  const [shortcut, setShortcut] = useState("Ctrl K");
  useEffect(() => {
    if (/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)) {
      const timer = window.setTimeout(() => setShortcut("⌘ K"), 0);
      return () => window.clearTimeout(timer);
    }
  }, []);
  return (
    <button
      type="button"
      onClick={openCommandPalette}
      aria-label="Open command palette"
      aria-keyshortcuts="Control+K Meta+K"
      title={`Search or jump to… (${shortcut})`}
      className={cn(
        "press inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-500 transition hover:border-slate-300 hover:bg-white hover:text-slate-700",
        className
      )}
    >
      <Search className="h-4 w-4" aria-hidden="true" />
      {!compact && (
        <>
          <span className="hidden xl:inline">Search…</span>
          <kbd className="ml-1 hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 xl:inline-block">
            {shortcut}
          </kbd>
        </>
      )}
    </button>
  );
}
