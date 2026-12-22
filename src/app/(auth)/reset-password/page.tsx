"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/auth-client";
import { cn } from "@/lib/utils";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirm?: string }>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: { password?: string; confirm?: string } = {};
    if (password.length < 8) nextErrors.password = "Use at least 8 characters.";
    if (confirm !== password) nextErrors.confirm = "Passwords do not match.";
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setError("");
    setLoading(true);
    try {
      const res = await authClient.resetPassword({ newPassword: password, token });
      if (res.error) {
        setError(
          res.error.status === 429
            ? "Too many attempts. Please wait a few minutes and try again."
            : "This reset link is invalid or has expired. Please request a new one."
        );
        return;
      }
      setDone(true);
      toast.success("Password updated. You can now sign in with your new password.");
    } catch {
      setError("Unable to reach the server. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="text-center" role="alert">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">
          Reset link is missing
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          This page needs a valid reset link from your email. Request a new one and open the link
          from that message.
        </p>
        <Link
          href="/forgot-password"
          className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="text-center" role="status">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">
          Password updated
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Your password has been changed successfully. Sign in with your new password to continue.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <>
      <span className="mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-700 ring-1 ring-rose-100">
        <KeyRound className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
        Choose a new password
      </h1>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
        Make it at least 8 characters long. You&apos;ll use it the next time you sign in.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="reset-password" className="mb-1.5 block text-xs font-semibold text-slate-700">
            New password
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="reset-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "reset-password-error" : undefined}
              placeholder="At least 8 characters"
              className={cn(
                "w-full rounded-xl border bg-white py-2.5 pl-9 pr-11 text-sm text-slate-900 transition placeholder:text-slate-400 focus:outline-none",
                fieldErrors.password
                  ? "border-rose-400 focus:border-rose-600"
                  : "border-slate-300 focus:border-rose-600"
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p id="reset-password-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="reset-confirm" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Confirm new password
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="reset-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(event) => {
                setConfirm(event.target.value);
                if (fieldErrors.confirm) setFieldErrors((prev) => ({ ...prev, confirm: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.confirm)}
              aria-describedby={fieldErrors.confirm ? "reset-confirm-error" : undefined}
              placeholder="Re-enter your new password"
              className={cn(
                "w-full rounded-xl border bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 transition placeholder:text-slate-400 focus:outline-none",
                fieldErrors.confirm
                  ? "border-rose-400 focus:border-rose-600"
                  : "border-slate-300 focus:border-rose-600"
              )}
            />
          </div>
          {fieldErrors.confirm && (
            <p id="reset-confirm-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
              {fieldErrors.confirm}
            </p>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium leading-relaxed text-rose-800"
          >
            {error}
            <Link href="/forgot-password" className="ml-1 font-bold underline">
              Request a new link
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {loading ? "Updating password..." : "Update password"}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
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
          <Suspense
            fallback={
              <div className="mt-8 flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-rose-600" aria-hidden="true" />
                Loading reset form...
              </div>
            }
          >
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
