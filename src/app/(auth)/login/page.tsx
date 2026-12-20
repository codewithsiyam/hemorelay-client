"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { useAuth } from "@/features/auth/AuthProvider";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

/** Only allow same-origin relative redirect targets (prevents open redirects). */
export function sanitizeNextUrl(raw: string | null | undefined, fallback = "/dashboard"): string {
  if (!raw) return fallback;
  let value = raw.trim();
  try {
    value = decodeURIComponent(value);
  } catch {
    return fallback;
  }
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = sanitizeNextUrl(searchParams.get("next"));
  const { user, loading: authLoading, refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Already signed in users who land on /login go straight to their destination
  useEffect(() => {
    if (!authLoading && user && !loading) {
      router.replace(nextUrl);
    }
  }, [authLoading, user, loading, nextUrl, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    let invalid = false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError("Enter a valid email address.");
      invalid = true;
    } else {
      setEmailError("");
    }
    if (password.length < 1) {
      setPasswordError("Enter your password.");
      invalid = true;
    } else {
      setPasswordError("");
    }
    if (invalid) return;

    setFormError("");
    setLoading(true);
    try {
      const res = await authClient.signIn.email({ email: trimmedEmail, password });
      if (res.error) {
        const status = res.error.status;
        if (status === 403) {
          setFormError("Your account has been blocked. Please contact an administrator.");
        } else {
          setFormError("Incorrect email or password. Please try again.");
        }
        return;
      }
      await refreshUser();
      toast.success("Welcome back!");
      router.replace(nextUrl);
    } catch {
      setFormError("Unable to sign in right now. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-10 sm:py-14">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-rose-700 via-rose-800 to-[#4c0519] p-8 text-white md:flex">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-rose-400/20 blur-3xl"
            aria-hidden="true"
          />
          <Link href="/" className="relative inline-flex items-center gap-2.5" aria-label="HEMORELAY home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/hemorelay-emblem.svg" alt="" className="h-10 w-10" />
            <span className="text-xl font-extrabold tracking-tight">
              HEMO<span className="text-rose-200">RELAY</span>
            </span>
          </Link>
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-200">
              Connecting Donors. Delivering Hope.
            </p>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight">
              Every drop counts. Your next donation could save up to three lives.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-rose-100">
              Sign in to manage donation requests, claim emergency calls near you, and track your
              120-day recovery window.
            </p>
          </div>
          <p className="relative flex items-center gap-2 text-xs text-rose-100/90">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Role-based access for donors, volunteers, and administrators.
          </p>
        </div>

        {/* Form panel */}
        <div className="p-6 sm:p-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-rose-700 md:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to home
          </Link>
          <div className="mt-4 md:mt-0">
            <Link href="/" className="inline-flex items-center gap-2 md:hidden" aria-label="HEMORELAY home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/hemorelay-emblem.svg" alt="" className="h-9 w-9" />
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                HEMO<span className="text-rose-700">RELAY</span>
              </span>
            </Link>
            <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900 md:mt-0">
              Sign in to your account
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Access your donor dashboard, requests, and funding history.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-800"
              >
                {formError}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError("");
                    if (formError) setFormError("");
                  }}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? "login-email-error" : undefined}
                  className={cn(
                    "w-full rounded-xl border bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 transition placeholder:text-slate-400 focus:outline-none",
                    emailError
                      ? "border-rose-400 focus:border-rose-600"
                      : "border-slate-300 focus:border-rose-600"
                  )}
                  placeholder="you@example.com"
                />
              </div>
              {emailError && (
                <p id="login-email-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {emailError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError("");
                    if (formError) setFormError("");
                  }}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? "login-password-error" : undefined}
                  className={cn(
                    "w-full rounded-xl border bg-white py-2.5 pl-9 pr-11 text-sm text-slate-900 transition placeholder:text-slate-400 focus:outline-none",
                    passwordError
                      ? "border-rose-400 focus:border-rose-600"
                      : "border-slate-300 focus:border-rose-600"
                  )}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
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
              {passwordError && (
                <p id="login-password-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {passwordError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-rose-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to HEMORELAY?{" "}
            <Link
              href={
                nextUrl !== "/dashboard"
                  ? `/register?next=${encodeURIComponent(nextUrl)}`
                  : "/register"
              }
              className="font-semibold text-rose-700 hover:underline"
            >
              Register as a Donor
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
          <div
            className="h-8 w-8 animate-spin rounded-full border-4 border-rose-700 border-t-transparent"
            role="status"
            aria-label="Loading sign in"
          />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
