"use client";

import React, { useState } from "react";
import { Check, Clock, Droplet, HeartPulse, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DonationStatus } from "@/types";

const STAGES = [
  {
    key: "pending",
    label: "Pending",
    description: "Request is live and waiting for an eligible donor to claim it.",
    icon: Clock,
  },
  {
    key: "inprogress",
    label: "In Progress",
    description: "A donor has claimed the request and is coordinating the donation.",
    icon: Droplet,
  },
  {
    key: "done",
    label: "Done",
    description: "The donation is completed and the donor's 120-day tracker starts.",
    icon: HeartPulse,
  },
] as const;

type StageKey = (typeof STAGES)[number]["key"];

function stageIndex(status: DonationStatus) {
  if (status === "pending") return 0;
  if (status === "inprogress") return 1;
  if (status === "done") return 2;
  return -1;
}

interface DonationPipelineProps {
  /** Current request status. Ignored when `interactive` is set. */
  status?: DonationStatus;
  /** In the guide, lets visitors preview each stage with buttons. */
  interactive?: boolean;
  className?: string;
}

/**
 * Animated donation pipeline: Pending → In Progress → Done.
 * Progress is shown with a width transition on the track (no looping motion),
 * and each reached node pops in with a short transform animation.
 */
export function DonationPipeline({ status = "pending", interactive = false, className }: DonationPipelineProps) {
  const [preview, setPreview] = useState<StageKey>("inprogress");
  const activeStatus: DonationStatus = interactive ? preview : status;
  const index = stageIndex(activeStatus);
  const canceled = activeStatus === "canceled";
  const progress = index >= 0 ? (index / (STAGES.length - 1)) * 100 : 0;

  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-rose-700">
            Donation pipeline
          </p>
          <h3 className="mt-0.5 text-base font-bold text-slate-900">
            {canceled ? "Request canceled" : "How a request moves forward"}
          </h3>
        </div>
        {canceled ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-500/20">
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Canceled
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800 ring-1 ring-inset ring-rose-600/20">
            Stage {index + 1} of {STAGES.length}
          </span>
        )}
      </div>

      {interactive && (
        <div
          className="mt-4 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1"
          role="group"
          aria-label="Preview pipeline stage"
        >
          {STAGES.map((stage) => (
            <button
              key={stage.key}
              type="button"
              aria-pressed={preview === stage.key}
              onClick={() => setPreview(stage.key)}
              className={cn(
                "press rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                preview === stage.key
                  ? "bg-white text-rose-800 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              {stage.label}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={preview === ("canceled" as StageKey)}
            onClick={() => setPreview("canceled" as StageKey)}
            className={cn(
              "press rounded-lg px-3 py-1.5 text-xs font-semibold transition",
              (preview as string) === "canceled"
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            Canceled
          </button>
        </div>
      )}

      {/* Track + nodes */}
      <ol className="relative mt-6 grid grid-cols-3 gap-2" aria-label="Donation stages">
        <span
          className="pointer-events-none absolute left-[16.667%] right-[16.667%] top-4 h-1 rounded-full bg-slate-200"
          aria-hidden="true"
        >
          <span
            className="block h-full rounded-full bg-gradient-to-r from-amber-500 via-rose-600 to-emerald-600 transition-[width] duration-500 ease-out"
            style={{ width: `${canceled ? 0 : progress}%` }}
          />
        </span>
        {STAGES.map((stage, stageIdx) => {
          const reached = !canceled && stageIdx <= index;
          const current = !canceled && stageIdx === index;
          const Icon = stage.icon;
          return (
            <li
              key={stage.key}
              aria-current={current ? "step" : undefined}
              className="relative flex flex-col items-center text-center"
            >
              <span
                key={`${stage.key}-${reached ? "on" : "off"}`}
                className={cn(
                  "relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 bg-white transition-colors",
                  reached
                    ? "animate-badge-pop border-rose-600 text-rose-700"
                    : "border-slate-200 text-slate-400",
                  stageIdx === 2 && reached && "border-emerald-600 text-emerald-700",
                  current && "pipeline-node-active"
                )}
              >
                {stageIdx < index && !canceled ? (
                  <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                ) : (
                  <Icon className="h-4 w-4" aria-hidden="true" />
                )}
                {current && stage.key === "inprogress" && (
                  <span
                    className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 animate-soft-pulse rounded-full bg-rose-500 ring-2 ring-white"
                    aria-hidden="true"
                  />
                )}
              </span>
              <span
                className={cn(
                  "mt-2 text-xs font-bold sm:text-sm",
                  reached ? "text-slate-900" : "text-slate-400"
                )}
              >
                {stage.label}
              </span>
              <span className="mt-0.5 hidden text-[11px] leading-relaxed text-slate-500 sm:block">
                {stage.description}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="mt-5 text-xs leading-relaxed text-slate-600 sm:hidden" aria-live="polite">
        {canceled
          ? "A canceled request is hidden from public pending listings. The requester can post a new request at any time."
          : STAGES[Math.max(0, index)].description}
      </p>
    </div>
  );
}
