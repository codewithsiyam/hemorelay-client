"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCheck,
  FileDown,
  Inbox,
  Mail,
  Phone,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { EmptyState, ErrorState } from "@/components/ui/AsyncState";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api/client";
import { datedCsvFilename, downloadCsv, type CsvColumn } from "@/lib/export";
import { cn } from "@/lib/utils";
import type { PaginationMeta } from "@/types";
import { toast } from "sonner";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: "new" | "reviewed";
  createdAt: string;
}

const STATUS_OPTIONS = [
  { value: "", label: "All messages" },
  { value: "new", label: "New" },
  { value: "reviewed", label: "Reviewed" },
];

export default function ContactMessagesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [items, setItems] = useState<ContactMessage[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page: String(page), limit: "10" });
        if (statusFilter) params.set("status", statusFilter);
        const res = await apiFetch<{ items: ContactMessage[]; pagination: PaginationMeta }>(
          `/api/contact/messages?${params.toString()}`,
          { requireAuth: true }
        );
        if (cancelled) return;
        setItems(res.items);
        setPagination(res.pagination);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setItems([]);
        setPagination(null);
        setError(err instanceof Error ? err.message : "Unable to load contact messages.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isAdmin, page, statusFilter, reloadKey]);

  if (!isAdmin) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-800"
      >
        Access denied: administrator privileges are required to view contact messages.
      </div>
    );
  }

  const refresh = () => setReloadKey((key) => key + 1);

  const handleExportCsv = () => {
    if (items.length === 0) {
      toast.info("There are no contact messages on this page to export.");
      return;
    }
    const columns: CsvColumn<ContactMessage>[] = [
      { header: "Name", value: (m) => m.name },
      { header: "Email", value: (m) => m.email },
      { header: "Phone", value: (m) => m.phone ?? "" },
      { header: "Message", value: (m) => m.message },
      { header: "Status", value: (m) => m.status },
      { header: "Received", value: (m) => m.createdAt },
    ];
    downloadCsv(datedCsvFilename("hemorelay-contact-messages"), columns, items);
    toast.success(`Exported ${items.length} message${items.length === 1 ? "" : "s"} to CSV`);
  };

  const updateStatus = async (message: ContactMessage, nextStatus: "new" | "reviewed") => {
    if (message.status === nextStatus) return;
    setUpdatingId(message.id);
    try {
      await apiFetch(`/api/contact/messages/${encodeURIComponent(message.id)}`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ status: nextStatus }),
      });
      setItems((prev) =>
        prev.map((item) => (item.id === message.id ? { ...item, status: nextStatus } : item))
      );
      if (statusFilter && statusFilter !== nextStatus) {
        // The row no longer matches the active filter — reload the current page.
        refresh();
      }
      toast.success(
        nextStatus === "reviewed"
          ? `Message from ${message.name} marked as reviewed`
          : `Message from ${message.name} marked as new`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the message status");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-rose-700">
            <Inbox className="h-3.5 w-3.5" aria-hidden="true" />
            Administrator
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Contact Messages
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Messages submitted through the public contact form. Mark each message as reviewed once
            you have followed up.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="contact-status-filter" className="text-xs font-semibold text-slate-600">
            Status
          </label>
          <select
            id="contact-status-filter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", loading && "animate-spin")}
              aria-hidden="true"
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={loading || items.length === 0}
            title="Exports the contact messages shown on this page"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-500" aria-live="polite">
        {loading
          ? "Loading contact messages…"
          : `${pagination?.total ?? items.length} message${(pagination?.total ?? items.length) === 1 ? "" : "s"} found`}
      </p>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto thin-scrollbar">
            <table className="data-table table-stack w-full text-left text-sm">
              <caption className="sr-only">Contact messages from the public contact form</caption>
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3">From</th>
                  <th scope="col" className="px-4 py-3">Message</th>
                  <th scope="col" className="px-4 py-3">Received</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [1, 2, 3, 4].map((row) => (
                    <tr key={row}>
                      {[1, 2, 3, 4, 5].map((cell) => (
                        <td key={cell} className="px-4 py-4">
                          <Skeleton className="h-4 w-full" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : items.length === 0 ? (
                  <tr className="table-empty-row">
                    <td colSpan={5} className="px-4 py-10">
                      <EmptyState
                        className="border-0 bg-transparent py-4 shadow-none"
                        icon={<Inbox className="h-9 w-9" />}
                        title={
                          statusFilter === "new"
                            ? "No new contact messages"
                            : statusFilter === "reviewed"
                              ? "No reviewed contact messages"
                              : "No contact messages yet"
                        }
                        description={
                          statusFilter
                            ? "Try a different status filter to see other messages."
                            : "Messages sent from the contact form on the public home page will appear here."
                        }
                        action={
                          statusFilter ? (
                            <button
                              type="button"
                              onClick={() => {
                                setStatusFilter("");
                                setPage(1);
                              }}
                              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Clear filter
                            </button>
                          ) : undefined
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  items.map((message) => (
                    <tr key={message.id} className="align-top transition hover:bg-slate-50/70">
                      <td data-label="From" className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">{message.name}</p>
                        <p className="mt-0.5 break-all text-xs text-slate-600">{message.email}</p>
                        {message.phone && (
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                            <Phone className="h-3 w-3" aria-hidden="true" />
                            {message.phone}
                          </p>
                        )}
                      </td>
                      <td data-label="Message" className="max-w-md px-4 py-3.5">
                        <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-700">
                          {message.message}
                        </p>
                      </td>
                      <td data-label="Received" className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                        {new Date(message.createdAt).toLocaleString()}
                      </td>
                      <td data-label="Status" className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset",
                            message.status === "new"
                              ? "bg-sky-50 text-sky-700 ring-sky-600/20"
                              : "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                          )}
                        >
                          {message.status}
                        </span>
                      </td>
                      <td data-label="Actions" className="px-4 py-3.5">
                        <div className="table-actions flex flex-wrap items-center justify-end gap-1.5">
                          <a
                            href={`mailto:${message.email}?subject=${encodeURIComponent(
                              "Re: Your message to HEMORELAY"
                            )}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            <Mail className="h-3 w-3" aria-hidden="true" />
                            Reply
                          </a>
                          {message.status === "new" ? (
                            <button
                              type="button"
                              disabled={updatingId === message.id}
                              onClick={() => void updateStatus(message, "reviewed")}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <CheckCheck className="h-3 w-3" aria-hidden="true" />
                              {updatingId === message.id ? "Saving…" : "Mark reviewed"}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={updatingId === message.id}
                              onClick={() => void updateStatus(message, "new")}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                              <RotateCcw className="h-3 w-3" aria-hidden="true" />
                              {updatingId === message.id ? "Saving…" : "Mark new"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={(next) => setPage(next)}
        />
      )}

      <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
        Contact messages are visible only to administrators.
      </p>
    </div>
  );
}
