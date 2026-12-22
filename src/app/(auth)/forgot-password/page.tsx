"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, KeyRound, Loader2, Mail, ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { cn } from "@/lib/utils";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/reset-password`
          : "/reset-password";
      const res = await authClient.requestPasswordReset({ email: trimmed, redirectTo });
      if (res.error) {
        if (res.error.status === 429) {
          setError("Too many requests. Please wait a few minutes and try again.");
        } else {
          setError(
            "We could not send the reset email right now. Email delivery may not be configured yet — please contact support."
          );
        }
        return;
      }
      setSent(true);
    } catch {
      setError("Unable to reach the server. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-10 sm:py-14">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_28px_70px_-36px_rgba(23,43,77,0.4)]">
        <div
          className="h-1.5 w-full bg-gradient-to-r from-[#D7193F] via-rose-400 to-[#172B4D]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-20 -top-16 h-52 w-52 rounded-full bg-rose-100/70 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative p-6 sm:p-8">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-rose-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to sign in
          </Link>

          {sent ? (
            <div className="mt-6 text-center" role="status">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </span>
              <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">
                Check your inbox
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                If an account exists for <span className="font-semibold text-slate-800">{email.trim()}</span>,
                we&apos;ve sent a password reset link. It is valid for 1 hour.
              </p>
              <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500">
                Didn&apos;t get it? Check your spam folder, or try again in a few minutes.
              </p>
              <Link
                href="/login"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800"
              >
                Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              <span className="mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-700 ring-1 ring-rose-100">
                <KeyRound className="h-6 w-6" aria-hidden="true" />
              </span>
              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
                Forgot your password?
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Enter the email linked to your HEMORELAY account and we&apos;ll send you a secure
                link to set a new password.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="forgot-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (error) setError("");
                      }}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? "forgot-error" : undefined}
                      placeholder="you@example.com"
                      className={cn(
                        "w-full rounded-xl border bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 transition placeholder:text-slate-400 focus:outline-none",
                        error
                          ? "border-rose-400 focus:border-rose-600"
                          : "border-slate-300 focus:border-rose-600"
                      )}
                    />
                  </div>
                </div>

                {error && (
                  <p
                    id="forgot-error"
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium leading-relaxed text-rose-800"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {loading ? "Sending reset link..." : "Send reset link"}
                </button>
              </form>

              <p className="mt-5 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                For your safety we never reveal whether an email is registered. Reset links expire
                after 1 hour and work only once.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
