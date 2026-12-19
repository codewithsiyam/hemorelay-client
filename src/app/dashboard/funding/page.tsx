"use client";

import React, { useCallback, useEffect, useState } from "react";
import { HandCoins } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import { formatBdt } from "@/lib/utils";
import type { FundingRecord } from "@/types";
import { toast } from "sonner";

export default function FundingPage() {
  const [items, setItems] = useState<FundingRecord[]>([]);
  const [totalVerifiedBdt, setTotalVerifiedBdt] = useState(0);
  const [paymentConfigured, setPaymentConfigured] = useState(false);
  const [provider, setProvider] = useState<"sslcommerz" | "stripe">("sslcommerz");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [amountBdt, setAmountBdt] = useState("500");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{
        items: FundingRecord[];
        totalVerifiedBdt: number;
        paymentConfigured: boolean;
        provider: "sslcommerz" | "stripe";
      }>("/api/funding", { requireAuth: true });
      setItems(data.items);
      setTotalVerifiedBdt(data.totalVerifiedBdt);
      setPaymentConfigured(data.paymentConfigured);
      setProvider(data.provider || "sslcommerz");
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ gatewayUrl: string }>("/api/funding/checkout", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify({ amountBdt: Number(amountBdt) }),
      });
      window.location.href = res.gatewayUrl;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to initiate payment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Community Funding</h1>
          <p className="text-xs text-slate-500">
            Total Verified Funds: <strong className="text-emerald-700">{formatBdt(totalVerifiedBdt)}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-rose-800"
        >
          <HandCoins className="h-4 w-4" />
          Give Fund
        </button>
      </div>

      {!paymentConfigured && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <strong>Payment configuration required ({provider.toUpperCase()}):</strong>{" "}
          {provider === "stripe" ? (
            <>
              Stripe credentials (<code className="font-mono">STRIPE_SECRET_KEY</code> and{" "}
              <code className="font-mono">STRIPE_WEBHOOK_SECRET</code>) are not yet configured on
              the server.
            </>
          ) : (
            <>
              SSLCOMMERZ sandbox credentials (<code className="font-mono">SSLCOMMERZ_STORE_ID</code>{" "}
              and <code className="font-mono">SSLCOMMERZ_STORE_PASSWORD</code>) are not yet
              configured on the server.
            </>
          )}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Donor Name</th>
              <th className="px-4 py-3">Amount (BDT)</th>
              <th className="px-4 py-3">Funding Date</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                  Loading funding history...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No funding transactions recorded yet.
                </td>
              </tr>
            ) : (
              items.map((f) => (
                <tr key={f.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{f.userName}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">{formatBdt(f.amountBdt)}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(f.paidAt || f.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        f.status === "paid"
                          ? "rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700"
                          : "rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-600"
                      }
                    >
                      {f.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Support HEMORELAY</h2>
            <p className="mt-1 text-xs text-slate-600">
              Contributions are processed securely via SSLCOMMERZ (BDT) and verified server-side.
            </p>
            <form onSubmit={handleCheckout} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Amount (BDT)
                </label>
                <input
                  type="number"
                  min={10}
                  max={500000}
                  required
                  value={amountBdt}
                  onChange={(e) => setAmountBdt(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
                >
                  {submitting ? "Redirecting..." : "Proceed to Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
