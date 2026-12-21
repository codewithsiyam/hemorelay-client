"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface TrendPoint {
  label: string;
  total: number;
  completed: number;
}

interface DonationTrendsPanelProps {
  period: "daily" | "weekly" | "monthly";
  onPeriodChange: (period: "daily" | "weekly" | "monthly") => void;
  trends: TrendPoint[];
  trendsLoading: boolean;
  bloodGroupDemand?: Array<{ bloodGroup: string; count: number }>;
}

const CHART_GRID = "var(--chart-grid)";
const CHART_TEXT = "var(--chart-text)";
const TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  color: "var(--foreground)",
  fontSize: 12,
};

/**
 * Recharts-powered trends + blood-group demand panel. Loaded through
 * `next/dynamic` so the charting library stays out of the dashboard's initial
 * JS bundle and only downloads when this panel renders.
 */
export function DonationTrendsPanel({
  period,
  onPeriodChange,
  trends,
  trendsLoading,
  bloodGroupDemand,
}: DonationTrendsPanelProps) {
  return (
    <>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Donation Request Trends</h2>
            <p className="text-xs text-slate-500">
              Total and completed requests for the selected cadence
            </p>
          </div>
          <div
            className="flex gap-1 rounded-xl bg-slate-100 p-1"
            role="group"
            aria-label="Trend period"
          >
            {(["daily", "weekly", "monthly"] as const).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={period === p}
                onClick={() => onPeriodChange(p)}
                className={
                  period === p
                    ? "press rounded-lg bg-white px-3 py-1.5 text-xs font-semibold capitalize text-rose-800 shadow-sm"
                    : "press rounded-lg px-3 py-1.5 text-xs font-medium capitalize text-slate-600 hover:text-slate-900"
                }
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 h-72 w-full">
          {trendsLoading ? (
            <div className="skeleton-shimmer h-full w-full rounded-xl bg-slate-100" />
          ) : trends.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-200 text-sm text-slate-500">
              No donation request trend data recorded for this period yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: CHART_TEXT }}
                  tickLine={false}
                  axisLine={{ stroke: CHART_GRID }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: CHART_TEXT }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "var(--surface-muted)" }} />
                <Bar dataKey="total" name="Total Requests" fill="#D7193F" radius={[6, 6, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {bloodGroupDemand && bloodGroupDemand.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Blood Group Demand</h2>
          <p className="text-xs text-slate-500">
            Recorded donation requests grouped by required blood group
          </p>
          <div className="mt-5 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={bloodGroupDemand}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                <XAxis
                  dataKey="bloodGroup"
                  tick={{ fontSize: 12, fill: CHART_TEXT }}
                  tickLine={false}
                  axisLine={{ stroke: CHART_GRID }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: CHART_TEXT }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "var(--surface-muted)" }} />
                <Bar dataKey="count" name="Requests" fill="#172B4D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </>
  );
}
