"use client";

import React, { useCallback, useEffect, useState } from "react";
import { HeartHandshake, Loader2, MessageSquareHeart, Send, Star } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { apiFetch } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import type { DonationRequest, FeedbackItem } from "@/types";
import { toast } from "sonner";

const RATING_LABELS: Record<number, string> = {
  1: "Not satisfied",
  2: "Could be better",
  3: "Good",
  4: "Very good",
  5: "Outstanding — thank you!",
};

export function RequestFeedback({ request }: { request: DonationRequest }) {
  const { user } = useAuth();
  const [feedback, setFeedback] = useState<FeedbackItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [hidden, setHidden] = useState(false);

  const isRequester = Boolean(user && request.requesterId === user.id);
  const isAssignedDonor = Boolean(user && request.donorId && request.donorId === user.id);
  const isStaff = user?.role === "admin" || user?.role === "volunteer";
  const canView = isRequester || isAssignedDonor || isStaff;
  const isDone = request.status === "done";

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<{ feedback: FeedbackItem | null }>(
        `/api/donation-requests/${request.id}/feedback`,
        { requireAuth: true }
      );
      setFeedback(data.feedback);
      setHidden(false);
    } catch {
      setHidden(true);
    } finally {
      setLoading(false);
    }
  }, [request.id]);

  useEffect(() => {
    if (!isDone || !canView) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (!cancelled) void load();
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isDone, canView, load]);

  if (!user || !isDone || !canView || hidden) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (rating < 1) {
      toast.error("Choose a star rating first.");
      return;
    }
    setSubmitting(true);
    try {
      const data = await apiFetch<{ feedback: FeedbackItem }>(
        `/api/donation-requests/${request.id}/feedback`,
        {
          method: "POST",
          requireAuth: true,
          body: JSON.stringify({ rating, message: message.trim() }),
        }
      );
      setFeedback(data.feedback);
      toast.success("Thank you! Your feedback was sent to the donor.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit feedback");
    } finally {
      setSubmitting(false);
    }
  };

  const activeRating = hovered || rating;

  return (
    <section
      aria-labelledby="feedback-heading"
      className="mt-6 rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 via-white to-amber-50 p-5 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-700 text-white shadow-sm">
          <MessageSquareHeart className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="feedback-heading" className="text-base font-extrabold text-slate-900">
            {isRequester ? "Say thank you to your donor" : "Requester's thank-you"}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
            {feedback
              ? isRequester
                ? "Your feedback is saved and visible to your donor."
                : `${request.requesterName} rated this donation ${feedback.rating}/5.`
              : isRequester
                ? "Rate your experience and leave a short note. The donor will receive it as a notification."
                : isAssignedDonor
                  ? "Feedback from the requester will appear here after they submit it."
                  : "No feedback has been submitted for this donation yet."}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading feedback…
        </div>
      ) : feedback ? (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-1" aria-label={`${feedback.rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((value) => (
              <Star
                key={value}
                className={cn(
                  "h-5 w-5",
                  value <= feedback.rating
                    ? "fill-amber-400 text-amber-400"
                    : "fill-slate-100 text-slate-300"
                )}
                aria-hidden="true"
              />
            ))}
            <span className="ml-2 text-xs font-bold text-slate-700">{feedback.rating}/5</span>
          </div>
          {feedback.message ? (
            <blockquote className="mt-3 border-l-2 border-rose-300 pl-3 text-sm italic leading-relaxed text-slate-700">
              “{feedback.message}”
            </blockquote>
          ) : (
            <p className="mt-2 text-xs text-slate-500">No written message was added.</p>
          )}
          <p className="mt-2 text-[11px] text-slate-400">
            Submitted {new Date(feedback.createdAt).toLocaleString("en-GB")}
          </p>
        </div>
      ) : isRequester ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <fieldset>
            <legend className="text-xs font-semibold text-slate-700">Your rating</legend>
            <div className="mt-2 flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Rating from 1 to 5 stars">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} star${value > 1 ? "s" : ""} — ${RATING_LABELS[value]}`}
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHovered(value)}
                  onMouseLeave={() => setHovered(0)}
                  onFocus={() => setHovered(value)}
                  onBlur={() => setHovered(0)}
                  className="rounded-lg p-0.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                >
                  <Star
                    className={cn(
                      "h-8 w-8 transition-transform",
                      value <= activeRating
                        ? "scale-105 fill-amber-400 text-amber-500"
                        : "fill-white text-slate-300"
                    )}
                    aria-hidden="true"
                  />
                </button>
              ))}
              {activeRating > 0 && (
                <span className="ml-1 text-xs font-semibold text-slate-600">
                  {RATING_LABELS[activeRating]}
                </span>
              )}
            </div>
          </fieldset>

          <div>
            <label htmlFor="feedback-message" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Short message <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="feedback-message"
              rows={3}
              maxLength={600}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Thank the donor, or share how the process went…"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-100"
            />
            <p className="mt-1 text-right text-[11px] text-slate-400">{message.length}/600</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <HeartHandshake className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
              One feedback per completed donation.
            </p>
            <button
              type="submit"
              disabled={submitting || rating < 1}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? "Sending…" : "Send Thank-You"}
            </button>
          </div>
        </form>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-white/70 px-4 py-3 text-xs text-slate-500">
          {isAssignedDonor
            ? "You will get a notification as soon as the requester leaves feedback."
            : "No feedback yet."}
        </p>
      )}
    </section>
  );
}
