"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ImagePlus, Lock, Pencil, Upload, X } from "lucide-react";
import { BLOOD_GROUPS, DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/data/bangladesh";
import { useAuth } from "@/features/auth/AuthProvider";
import { DonorIdCard } from "@/components/dashboard/DonorIdCard";
import { apiFetch } from "@/lib/api/client";
import { uploadAvatarFile, validateAvatarFile } from "@/lib/api/upload-avatar";
import { addDaysToDateString, cn, todayDhaka } from "@/lib/utils";
import type { BloodGroup } from "@/data/bangladesh";
import { toast } from "sonner";

interface ProfileForm {
  name: string;
  avatar: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  isAvailable: boolean;
  pausedUntil: string;
}

function formFromUser(user: {
  name: string;
  avatar: string | null;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  isAvailable: boolean;
  pausedUntil?: string | null;
}): ProfileForm {
  // Legacy or API-created accounts may hold a district/upazila pair that is not in the
  // official list. Normalise it to a valid pair so unrelated edits (availability, pause,
  // avatar) are never rejected by server-side location validation.
  const district = (DISTRICTS as readonly string[]).includes(user.district)
    ? user.district
    : (DISTRICTS[0] ?? "Dhaka");
  const districtUpazilas = UPAZILAS_BY_DISTRICT[district] || [];
  const upazila = districtUpazilas.includes(user.upazila) ? user.upazila : districtUpazilas[0] || "";
  return {
    name: user.name,
    avatar: user.avatar || "",
    bloodGroup: user.bloodGroup,
    district,
    upazila,
    isAvailable: user.isAvailable,
    pausedUntil: user.pausedUntil || "",
  };
}

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [nameError, setNameError] = useState("");
  const [form, setForm] = useState<ProfileForm | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Enter edit mode with a fresh copy of the current profile whenever the user clicks Edit
  const startEditing = () => {
    if (!user) return;
    setForm(formFromUser(user));
    setNameError("");
    setEditing(true);
  };

  useEffect(() => {
    if (!editing && user) {
      const timer = window.setTimeout(() => setForm(formFromUser(user)), 0);
      return () => window.clearTimeout(timer);
    }
  }, [editing, user]);

  if (!user) return null;

  const activeForm = form ?? formFromUser(user);
  const upazilas = UPAZILAS_BY_DISTRICT[activeForm.district] || [];
  const isDonor = user.role === "donor";

  const updateField = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => {
    setForm((prev) => ({ ...(prev ?? formFromUser(user)), [key]: value }));
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const validationError = validateAvatarFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setUploading(true);
    try {
      const url = await uploadAvatarFile(file);
      updateField("avatar", url);
      toast.success("Image uploaded. Save changes to keep it.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Avatar upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = activeForm.name.trim();
    if (trimmedName.length < 2) {
      setNameError("Name must be at least 2 characters.");
      return;
    }
    setNameError("");
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: trimmedName,
        avatar: activeForm.avatar.trim(),
        bloodGroup: activeForm.bloodGroup,
        district: activeForm.district,
        upazila: activeForm.upazila,
        isAvailable: activeForm.isAvailable,
        pausedUntil: activeForm.pausedUntil || null,
      };
      await apiFetch("/api/users/me", {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify(payload),
      });
      await refreshUser();
      setEditing(false);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const readOnlyInput =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 disabled:cursor-default disabled:opacity-100";
  const editInput =
    "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 transition focus:border-rose-600 focus:outline-none";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-700">Account</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">My Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review your details first, then choose Edit to make changes.
          </p>
        </div>
        {!editing ? (
          <button
            type="button"
            onClick={startEditing}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit Profile
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
            Editing — remember to save
          </span>
        )}
      </div>

      {isDonor && <DonorIdCard user={user} />}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <form onSubmit={handleSave} className="space-y-5" noValidate>
          {/* Avatar */}
          <div className="flex flex-wrap items-center gap-4">
            {activeForm.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeForm.avatar}
                alt="Profile avatar preview"
                className="h-20 w-20 rounded-2xl border border-slate-200 object-cover shadow-sm"
              />
            ) : (
              <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-rose-50 text-2xl font-extrabold text-rose-700 ring-1 ring-inset ring-rose-200">
                {activeForm.name.slice(0, 1).toUpperCase() || "U"}
              </span>
            )}
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs font-semibold text-slate-700">Profile photo</p>
              {editing ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    <input
                      ref={fileInputRef}
                      id="profile-avatar-file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={handleFileSelect}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      {uploading ? "Uploading…" : "Upload Image"}
                    </button>
                    {activeForm.avatar && (
                      <button
                        type="button"
                        onClick={() => updateField("avatar", "")}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <label htmlFor="profile-avatar-url" className="sr-only">
                    Avatar image URL
                  </label>
                  <input
                    id="profile-avatar-url"
                    type="url"
                    inputMode="url"
                    placeholder="or paste a direct https:// image URL"
                    value={activeForm.avatar}
                    onChange={(e) => updateField("avatar", e.target.value)}
                    className={editInput}
                  />
                  <p className="text-[11px] text-slate-500">
                    JPEG, PNG, or WebP up to 2 MB. Images are validated before upload.
                  </p>
                </>
              ) : (
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  {activeForm.avatar ? "Photo added" : "No photo added yet"}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-slate-100" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                autoComplete="name"
                disabled={!editing}
                value={activeForm.name}
                onChange={(e) => {
                  updateField("name", e.target.value);
                  if (nameError) setNameError("");
                }}
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? "profile-name-error" : undefined}
                className={editing ? editInput : readOnlyInput}
              />
              {nameError && (
                <p id="profile-name-error" role="alert" className="mt-1 text-xs font-medium text-rose-700">
                  {nameError}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="profile-email"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                Email Address
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                  <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                  Always read-only
                </span>
              </label>
              <input
                id="profile-email"
                type="email"
                readOnly
                aria-readonly="true"
                value={user.email}
                className={cn(readOnlyInput, "text-slate-600")}
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Your sign-in email can never be changed from the profile.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="profile-blood"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Blood Group
              </label>
              <select
                id="profile-blood"
                disabled={!editing}
                value={activeForm.bloodGroup}
                onChange={(e) => updateField("bloodGroup", e.target.value as BloodGroup)}
                className={cn(editing ? editInput : readOnlyInput, editing && "bg-white")}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="profile-district"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                District
              </label>
              <select
                id="profile-district"
                disabled={!editing}
                value={activeForm.district}
                onChange={(e) => {
                  const nextDistrict = e.target.value;
                  const nextUpazila = UPAZILAS_BY_DISTRICT[nextDistrict]?.[0] || "";
                  setForm((prev) => ({
                    ...(prev ?? formFromUser(user)),
                    district: nextDistrict,
                    upazila: nextUpazila,
                  }));
                }}
                className={cn(editing ? editInput : readOnlyInput, editing && "bg-white")}
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="profile-upazila"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Upazila
              </label>
              <select
                id="profile-upazila"
                disabled={!editing}
                value={activeForm.upazila}
                onChange={(e) => updateField("upazila", e.target.value)}
                className={cn(editing ? editInput : readOnlyInput, editing && "bg-white")}
              >
                {upazilas.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label
            className={cn(
              "flex items-start gap-3 rounded-xl border p-4 text-sm",
              editing
                ? "cursor-pointer border-slate-200 bg-slate-50/60"
                : "border-slate-100 bg-slate-50/40"
            )}
          >
            <input
              type="checkbox"
              disabled={!editing}
              checked={activeForm.isAvailable}
              onChange={(e) => updateField("isAvailable", e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-rose-700"
            />
            <span>
              <span className="block font-semibold text-slate-800">
                Available to donate — show me in donor search
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Uncheck to hide your profile from public donor search results. Your account stays
                active either way.
              </span>
            </span>
          </label>

          {isDonor && (() => {
            const today = todayDhaka();
            const pausedNow = Boolean(activeForm.pausedUntil && activeForm.pausedUntil >= today);
            return (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Temporary pause (vacation mode)
                    </p>
                    <p className="mt-0.5 max-w-lg text-xs leading-relaxed text-slate-500">
                      Going away or unable to donate for a while? Paused donors are hidden from
                      public donor search until the pause date passes. Your account stays active and
                      you can resume at any time.
                    </p>
                  </div>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset",
                      pausedNow
                        ? "bg-amber-50 text-amber-800 ring-amber-600/30"
                        : "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                    )}
                  >
                    {pausedNow ? `Paused until ${activeForm.pausedUntil}` : "Not paused"}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-end gap-3">
                  <div>
                    <label
                      htmlFor="profile-paused-until"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Pause until
                    </label>
                    <input
                      id="profile-paused-until"
                      type="date"
                      disabled={!editing}
                      min={today}
                      value={activeForm.pausedUntil}
                      onChange={(e) => updateField("pausedUntil", e.target.value)}
                      className={cn(editing ? editInput : readOnlyInput, "w-44")}
                    />
                  </div>
                  {editing && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateField("pausedUntil", addDaysToDateString(today, 7))}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        Pause 7 days
                      </button>
                      <button
                        type="button"
                        onClick={() => updateField("pausedUntil", addDaysToDateString(today, 30))}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        Pause 30 days
                      </button>
                      {activeForm.pausedUntil && (
                        <button
                          type="button"
                          onClick={() => updateField("pausedUntil", "")}
                          className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                        >
                          Resume now
                        </button>
                      )}
                    </div>
                  )}
                </div>
                {editing && (
                  <p className="mt-2 text-[11px] text-slate-500">
                    Pause changes take effect after you press Save Changes.
                  </p>
                )}
              </div>
            );
          })()}

          {editing && (
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-5">
              <button
                type="button"
                disabled={saving || uploading}
                onClick={() => {
                  setForm(formFromUser(user));
                  setNameError("");
                  setEditing(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:opacity-50"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
