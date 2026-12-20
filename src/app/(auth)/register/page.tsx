"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, ImagePlus, Upload } from "lucide-react";
import { BLOOD_GROUPS, DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/data/bangladesh";
import { authClient } from "@/lib/auth/auth-client";
import { uploadAvatarFile, validateAvatarFile } from "@/lib/api/upload-avatar";
import { useAuth } from "@/features/auth/AuthProvider";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

function sanitizeNext(raw: string | null): string | null {
  if (!raw) return null;
  let value = raw.trim();
  try {
    value = decodeURIComponent(value);
  } catch {
    return null;
  }
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  if (value === "/register" || value.startsWith("/register?") || value.startsWith("/login")) return null;
  return value;
}

function passwordScore(password: string): { score: 0 | 1 | 2 | 3; label: string } {
  if (password.length === 0) return { score: 0, label: "" };
  let variety = 0;
  if (/[a-z]/.test(password)) variety += 1;
  if (/[A-Z]/.test(password)) variety += 1;
  if (/\d/.test(password)) variety += 1;
  if (/[^A-Za-z0-9]/.test(password)) variety += 1;
  if (password.length >= 12 && variety >= 3) return { score: 3, label: "Strong" };
  if (password.length >= 8 && variety >= 2) return { score: 2, label: "Good" };
  return { score: 1, label: "Weak" };
}

interface FieldErrors {
  name?: string;
  email?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  password?: string;
  confirmPassword?: string;
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = sanitizeNext(searchParams.get("next")) ?? "/dashboard";
  const { user, loading: authLoading, refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState("");
  const [uploading, setUploading] = useState(false);
  const [bloodGroup, setBloodGroup] = useState<string>("O+");
  const [district, setDistrict] = useState<string>("Dhaka");
  const [upazila, setUpazila] = useState<string>(
    UPAZILAS_BY_DISTRICT["Dhaka"]?.[0] || "Savar"
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const upazilas = UPAZILAS_BY_DISTRICT[district] || [];
  const strength = passwordScore(password);

  useEffect(() => {
    if (!authLoading && user && !loading) {
      router.replace(nextUrl);
    }
  }, [authLoading, user, loading, nextUrl, router]);

  const clearError = (field: keyof FieldErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    const nextList = UPAZILAS_BY_DISTRICT[nextDistrict] || [];
    setUpazila(nextList[0] || "");
    clearError("district");
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const validationError = validateAvatarFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setUploading(true);
    try {
      const url = await uploadAvatarFile(file);
      setAvatar(url);
      toast.success("Avatar uploaded successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to upload avatar");
    } finally {
      setUploading(false);
    }
  };

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) next.name = "Enter your full name (at least 2 characters).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!BLOOD_GROUPS.includes(bloodGroup as (typeof BLOOD_GROUPS)[number])) {
      next.bloodGroup = "Select your blood group.";
    }
    if (!DISTRICTS.includes(district)) next.district = "Select your district.";
    if (!upazilas.includes(upazila)) next.upazila = "Select your upazila.";
    if (password.length < 8) next.password = "Password must be at least 8 characters.";
    if (confirmPassword !== password) next.confirmPassword = "Passwords do not match.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;
    setLoading(true);
    try {
      const signUpPayload: Record<string, unknown> = {
        email: email.trim(),
        password,
        name: name.trim(),
        bloodGroup,
        district,
        upazila,
      };
      if (avatar.trim()) {
        signUpPayload.image = avatar.trim();
        signUpPayload.avatar = avatar.trim();
      }
      // @ts-expect-error Better Auth additionalFields are registered on the server
      const res = await authClient.signUp.email(signUpPayload);
      if (res.error) {
        const message = res.error.message || "";
        if (/exist/i.test(message)) {
          setErrors((prev) => ({ ...prev, email: "An account with this email already exists." }));
        } else {
          setFormError(message || "Registration failed. Please check your details and try again.");
        }
        return;
      }
      await refreshUser();
      toast.success("Registration successful! Welcome to HEMORELAY.");
      router.replace(nextUrl);
    } catch {
      setFormError("Registration failed. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputBase =
    "w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:outline-none";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-10 sm:py-14">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="mb-7 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5" aria-label="HEMORELAY home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/hemorelay-emblem.svg" alt="" className="h-10 w-10" />
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              HEMO<span className="text-rose-700">RELAY</span>
            </span>
          </Link>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            Join as a Blood Donor
          </h1>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Create your free donor account. New accounts start with the Donor role and Active
            status.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-800"
            >
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError("name");
                }}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "reg-name-error" : undefined}
                className={cn(
                  inputBase,
                  errors.name ? "border-rose-400 focus:border-rose-600" : "border-slate-300 focus:border-rose-600"
                )}
                placeholder="Your full name"
              />
              {errors.name && (
                <p id="reg-name-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {errors.name}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError("email");
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "reg-email-error" : undefined}
                className={cn(
                  inputBase,
                  errors.email ? "border-rose-400 focus:border-rose-600" : "border-slate-300 focus:border-rose-600"
                )}
                placeholder="you@example.com"
              />
              {errors.email && (
                <p id="reg-email-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          {/* Avatar upload via ImageBB + URL fallback */}
          <fieldset>
            <legend className="mb-1.5 block text-xs font-semibold text-slate-700">
              Profile Photo <span className="font-normal text-slate-400">(optional)</span>
            </legend>
            <div className="flex flex-wrap items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatar}
                  alt="Selected avatar preview"
                  className="h-16 w-16 rounded-2xl border border-slate-200 bg-white object-cover shadow-sm"
                />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-slate-400">
                  <ImagePlus className="h-6 w-6" aria-hidden="true" />
                </span>
              )}
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileInputRef}
                    id="reg-avatar-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={handleAvatarUpload}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading || loading}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    {uploading ? "Uploading…" : avatar ? "Replace Image" : "Upload Image"}
                  </button>
                  {avatar && (
                    <button
                      type="button"
                      onClick={() => setAvatar("")}
                      disabled={uploading}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <label htmlFor="reg-avatar-url" className="sr-only">
                  Or paste a direct image URL
                </label>
                <input
                  id="reg-avatar-url"
                  type="url"
                  inputMode="url"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="or paste a direct https:// image URL"
                  className={cn(inputBase, "border-slate-300 focus:border-rose-600")}
                />
                <p className="text-[11px] text-slate-500">JPEG, PNG, or WebP up to 2 MB.</p>
              </div>
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="reg-blood" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Blood Group
              </label>
              <select
                id="reg-blood"
                value={bloodGroup}
                onChange={(e) => {
                  setBloodGroup(e.target.value);
                  clearError("bloodGroup");
                }}
                aria-invalid={Boolean(errors.bloodGroup)}
                className={cn(inputBase, "border-slate-300 focus:border-rose-600")}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="reg-district" className="mb-1.5 block text-xs font-semibold text-slate-700">
                District
              </label>
              <select
                id="reg-district"
                value={district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                aria-invalid={Boolean(errors.district)}
                className={cn(inputBase, "border-slate-300 focus:border-rose-600")}
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="reg-upazila" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Upazila
              </label>
              <select
                id="reg-upazila"
                value={upazila}
                onChange={(e) => {
                  setUpazila(e.target.value);
                  clearError("upazila");
                }}
                aria-invalid={Boolean(errors.upazila)}
                className={cn(inputBase, "border-slate-300 focus:border-rose-600")}
              >
                {upazilas.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-password" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  minLength={8}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearError("password");
                  }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby="reg-password-help"
                  className={cn(
                    inputBase,
                    "pr-11",
                    errors.password ? "border-rose-400 focus:border-rose-600" : "border-slate-300 focus:border-rose-600"
                  )}
                  placeholder="Minimum 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide passwords" : "Show passwords"}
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
              {errors.password ? (
                <p id="reg-password-help" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {errors.password}
                </p>
              ) : password ? (
                <div id="reg-password-help" className="mt-2">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    {[1, 2, 3].map((level) => (
                      <span
                        key={level}
                        className={cn(
                          "h-1.5 flex-1 rounded-full",
                          strength.score >= level
                            ? strength.score === 1
                              ? "bg-rose-500"
                              : strength.score === 2
                                ? "bg-amber-500"
                                : "bg-emerald-500"
                            : "bg-slate-200"
                        )}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-slate-500">
                    Password strength: <span className="text-slate-700">{strength.label}</span>
                  </p>
                </div>
              ) : (
                <p id="reg-password-help" className="mt-1.5 text-[11px] text-slate-500">
                  Use at least 8 characters. Mixing letters, numbers and symbols makes it stronger.
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="reg-confirm-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Confirm Password
              </label>
              <input
                id="reg-confirm-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearError("confirmPassword");
                }}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={errors.confirmPassword ? "reg-confirm-error" : undefined}
                className={cn(
                  inputBase,
                  errors.confirmPassword
                    ? "border-rose-400 focus:border-rose-600"
                    : "border-slate-300 focus:border-rose-600"
                )}
                placeholder="Repeat password"
              />
              {errors.confirmPassword && (
                <p id="reg-confirm-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || uploading}
            className="w-full rounded-xl bg-rose-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating account…" : "Create Donor Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            href={
              nextUrl !== "/dashboard" ? `/login?next=${encodeURIComponent(nextUrl)}` : "/login"
            }
            className="font-semibold text-rose-700 hover:underline"
          >
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
          <div
            className="h-8 w-8 animate-spin rounded-full border-4 border-rose-700 border-t-transparent"
            role="status"
            aria-label="Loading registration form"
          />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
