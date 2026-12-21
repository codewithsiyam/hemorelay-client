"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  FileText,
  HandCoins,
  Info,
  Printer,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { EmptyState, ErrorState } from "@/components/ui/AsyncState";
import { BrandLoader } from "@/components/brand/BrandLoader";
import { Logo } from "@/components/brand/Logo";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api/client";
import { cn, formatBdt } from "@/lib/utils";
import type { FundingRecord, FundingStatus, PaginationMeta } from "@/types";
import { toast } from "sonner";

interface FundingResponse {
  items: FundingRecord[];
  totalVerifiedBdt: number;
  paymentConfigured: boolean;
  pagination?: PaginationMeta;
}

const FUNDING_STATUS_STYLE: Record<FundingStatus, string> = {
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  pending: "bg-amber-50 text-amber-800 ring-amber-600/20",
  failed: "bg-rose-50 text-rose-700 ring-rose-600/20",
  canceled: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

function FundingPageContent() {
  const searchParams = useSearchParams();
  const paymentParam = searchParams.get("payment");
  const tranIdParam = searchParams.get("tranId");

  const [items, setItems] = useState<FundingRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [totalVerifiedBdt, setTotalVerifiedBdt] = useState(0);
  const [paymentConfigured, setPaymentConfigured] = useState(true);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [amountBdt, setAmountBdt] = useState("500");
  const [amountError, setAmountError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<FundingRecord | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setRefreshing(true);
      try {
        const data = await apiFetch<FundingResponse>(`/api/funding?page=${page}&limit=15`, {
          requireAuth: true,
        });
        if (cancelled) return;
        setItems(data.items);
        setPagination(data.pagination ?? null);
        setTotalVerifiedBdt(data.totalVerifiedBdt);
        setPaymentConfigured(data.paymentConfigured);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to load funding history.");
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [page, reloadKey]);

  const tracked = tranIdParam ? items.find((item) => item.transactionId === tranIdParam) : undefined;
  const awaitingVerification =
    paymentParam === "pending_verification" && (!tracked || tracked.status === "pending");

  // While a Stripe checkout redirect is pending webhook verification, refresh a few times.
  useEffect(() => {
    if (!awaitingVerification) return;
    let attempts = 0;
    const interval = window.setInterval(() => {
      attempts += 1;
      setReloadKey((key) => key + 1);
      if (attempts >= 10) window.clearInterval(interval);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [awaitingVerification]);

  const refresh = () => setReloadKey((key) => key + 1);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(amountBdt);
    if (!Number.isInteger(amount)) {
      setAmountError("Enter a whole number amount in BDT.");
      return;
    }
    if (amount < 10) {
      setAmountError("Minimum contribution is 10 BDT.");
      return;
    }
    if (amount > 500000) {
      setAmountError("Maximum contribution is 500,000 BDT.");
      return;
    }
    setAmountError("");
    setSubmitting(true);
    try {
      const res = await apiFetch<{ gatewayUrl: string }>("/api/funding/checkout", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify({ amountBdt: amount }),
      });
      window.location.href = res.gatewayUrl;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to start the payment. Try again.");
      setSubmitting(false);
    }
  };

  const hasTrackedSuccess =
    paymentParam === "pending_verification" && tracked?.status === "paid";
  const hasTrackedFailure =
    tracked?.status === "failed" || tracked?.status === "canceled" || paymentParam === "canceled";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-rose-700">
            <HandCoins className="h-3.5 w-3.5" aria-hidden="true" />
            Community funding
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Support HEMORELAY
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Verified contributions keep donor coordination running across Bangladesh.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setAmountError("");
            setModalOpen(true);
          }}
          disabled={!paymentConfigured}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <HandCoins className="h-4 w-4" aria-hidden="true" />
          Give Fund
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-6 shadow-sm">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-800">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Total Verified Funds
          </p>
          {loading ? (
            <span className="mt-3 block h-9 w-40 animate-pulse rounded-lg bg-emerald-100" />
          ) : (
            <p className="mt-2 text-3xl font-extrabold tabular-nums tracking-tight text-emerald-800">
              {formatBdt(totalVerifiedBdt)}
            </p>
          )}
          <p className="mt-1 text-xs text-emerald-700/80">
            Only payments confirmed by server-side Stripe webhooks are counted.
          </p>
        </div>
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Info className="h-4 w-4" aria-hidden="true" />
              How verification works
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              After checkout you return here while your bank confirms the payment. Redirects are
              never treated as proof — only the Stripe webhook marks a contribution as paid.
            </p>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} aria-hidden="true" />
            Refresh history
          </button>
        </div>
      </div>

      {/* Payment banners */}
      {hasTrackedSuccess && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
          <div>
            <p className="font-semibold">Payment verified — thank you!</p>
            <p className="text-xs text-emerald-800">
              {tracked
                ? `${formatBdt(tracked.amountBdt)} was confirmed by Stripe and added to verified funding.`
                : "Your contribution has been confirmed by Stripe."}
            </p>
          </div>
        </div>
      )}

      {paymentParam === "pending_verification" && !hasTrackedSuccess && !hasTrackedFailure && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
          <div className="flex-1">
            <p className="font-semibold">Waiting for payment verification</p>
            <p className="text-xs text-amber-800">
              Your payment is being confirmed by Stripe. This page refreshes automatically and the
              contribution is added to verified funds once the webhook arrives. It is not counted
              until then.
            </p>
          </div>
        </div>
      )}

      {hasTrackedFailure && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
          <div>
            <p className="font-semibold">Payment was not completed</p>
            <p className="text-xs text-rose-800">
              No verified funds were added. You can safely try again whenever you are ready.
            </p>
          </div>
        </div>
      )}

      {!paymentConfigured && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>Online payments are temporarily unavailable.</strong> Please try again later.
            Existing funding records remain visible below.
          </p>
        </div>
      )}

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-bold text-slate-900">Funding history</h2>
            <span className="text-xs text-slate-500" aria-live="polite">
              {loading
                ? "Loading…"
                : `${pagination?.total ?? items.length} transaction${(pagination?.total ?? items.length) === 1 ? "" : "s"}`}
            </span>
          </div>
          <div className="overflow-x-auto thin-scrollbar">
            <table className="data-table table-stack w-full text-left text-sm">
              <caption className="sr-only">Community funding transactions</caption>
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3">Donor Name</th>
                  <th scope="col" className="px-4 py-3">Amount</th>
                  <th scope="col" className="px-4 py-3">Date</th>
                  <th scope="col" className="px-4 py-3">Reference</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [1, 2, 3].map((row) => (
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
                        icon={<HandCoins className="h-9 w-9" />}
                        title="No funding transactions yet"
                        description="Be the first supporter — contributions are processed through Stripe Checkout and verified by webhook."
                        action={
                          paymentConfigured ? (
                            <button
                              type="button"
                              onClick={() => setModalOpen(true)}
                              className="rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-800"
                            >
                              Give Fund
                            </button>
                          ) : undefined
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  items.map((f) => (
                    <tr
                      key={f.id}
                      className={cn(
                        "transition hover:bg-slate-50/70",
                        f.transactionId === tranIdParam && "bg-amber-50/40"
                      )}
                    >
                      <td data-label="Donor Name" className="px-4 py-3 font-semibold text-slate-900">{f.userName}</td>
                      <td data-label="Amount" className="px-4 py-3 font-bold tabular-nums text-slate-900">
                        {formatBdt(f.amountBdt)}
                      </td>
                      <td data-label="Date" className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {new Date(f.paidAt || f.createdAt).toLocaleDateString()}
                      </td>
                      <td data-label="Reference" className="px-4 py-3 font-mono text-[11px] text-slate-500">
                        {f.transactionId.slice(0, 16)}
                      </td>
                      <td data-label="Status" className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset",
                            FUNDING_STATUS_STYLE[f.status] ?? FUNDING_STATUS_STYLE.pending
                          )}
                        >
                          {f.status === "pending" ? "Pending verification" : f.status}
                        </span>
                      </td>
                      <td data-label="Receipt" className="px-4 py-3 text-right">
                        {f.status === "paid" ? (
                          <button
                            type="button"
                            onClick={() => setReceipt(f)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            <FileText className="h-3 w-3" aria-hidden="true" />
                            Receipt
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {pagination && pagination.totalPages > 1 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={(next) => setPage(next)}
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => {
          if (!submitting) setModalOpen(false);
        }}
        title="Support HEMORELAY"
        description="Contributions are processed securely by Stripe Checkout in BDT and verified through server-side webhooks."
        size="md"
      >
        <form onSubmit={handleCheckout} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="funding-amount"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Amount (BDT)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                ৳
              </span>
              <input
                id="funding-amount"
                type="number"
                inputMode="numeric"
                step={1}
                min={10}
                max={500000}
                required
                value={amountBdt}
                onChange={(e) => {
                  setAmountBdt(e.target.value);
                  setAmountError("");
                }}
                aria-invalid={Boolean(amountError)}
                aria-describedby={amountError ? "funding-amount-error" : "funding-amount-help"}
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-8 pr-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
              />
            </div>
            {amountError ? (
              <p id="funding-amount-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                {amountError}
              </p>
            ) : (
              <p id="funding-amount-help" className="mt-1.5 text-[11px] text-slate-500">
                Whole number between 10 and 500,000 BDT.
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {[100, 500, 1000, 5000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setAmountBdt(String(preset));
                  setAmountError("");
                }}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-semibold transition",
                  amountBdt === String(preset)
                    ? "border-rose-600 bg-rose-50 text-rose-800"
                    : "border-slate-300 text-slate-700 hover:bg-slate-50"
                )}
              >
                ৳{preset.toLocaleString()}
              </button>
            ))}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !paymentConfigured}
              className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-800 disabled:opacity-50"
            >
              {submitting ? "Redirecting to Stripe…" : "Proceed to Payment"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(receipt)}
        onClose={() => setReceipt(null)}
        title="Funding Receipt"
        description="Proof of a contribution verified by the Stripe webhook."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print / Save PDF
            </button>
          </>
        }
      >
        {receipt && (
          <article className="receipt-sheet rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex flex-col items-start gap-1.5">
                <Logo variant="horizontal" className="brand-logo-plate h-9 w-auto" />
                <p className="text-[11px] text-slate-500">Community Blood Support Fund</p>
              </div>
              <div className="relative flex flex-col items-end">
                <p className="text-[11px] text-slate-500">Official contribution receipt</p>
                <span className="stamp-verified mt-2 inline-flex items-center gap-1.5 rounded-lg border-2 border-emerald-600/70 bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Verified
                </span>
              </div>
            </div>

            <div className="py-5 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Contribution amount
              </p>
              <p className="mt-1 text-3xl font-extrabold tabular-nums text-slate-900">
                {formatBdt(receipt.amountBdt)}
              </p>
              <p className="mt-1 text-xs text-slate-500">Verified via Stripe server-side webhook</p>
            </div>

            <dl className="grid gap-x-6 gap-y-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-slate-500">Contributor</dt>
                <dd className="mt-0.5 break-words font-semibold text-slate-900">
                  {receipt.userName}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Status</dt>
                <dd className="mt-0.5 font-semibold capitalize text-emerald-700">
                  {receipt.status}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Verified on</dt>
                <dd className="mt-0.5 text-slate-800">
                  {new Date(receipt.paidAt || receipt.createdAt).toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Payment provider</dt>
                <dd className="mt-0.5 capitalize text-slate-800">{receipt.provider}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-semibold text-slate-500">Transaction reference</dt>
                <dd className="mt-0.5 break-all font-mono text-[11px] text-slate-800">
                  {receipt.transactionId}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-semibold text-slate-500">Receipt number</dt>
                <dd className="mt-0.5 font-mono text-[11px] text-slate-800">
                  HR-RCPT-{receipt.id.slice(-10).toUpperCase()}
                </dd>
              </div>
            </dl>

            <p className="mt-5 border-t border-slate-100 pt-3 text-[10px] leading-relaxed text-slate-500">
              This receipt acknowledges a contribution to HEMORELAY&apos;s community support fund. It
              is not a tax exemption certificate. Only payments confirmed by Stripe&apos;s
              signature-verified webhook are marked as paid.
            </p>
          </article>
        )}
      </Modal>
    </div>
  );
}

export default function FundingPage() {
  return (
    <Suspense fallback={<BrandLoader label="Loading funding" compact heightClassName="min-h-[40vh]" />}>
      <FundingPageContent />
    </Suspense>
  );
}
