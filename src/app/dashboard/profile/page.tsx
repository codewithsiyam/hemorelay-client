"use client";

import React, { useEffect, useState } from "react";
import { BLOOD_GROUPS, DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/data/bangladesh";
import { useAuth } from "@/features/auth/AuthProvider";
import { DonorIdCard } from "@/components/dashboard/DonorIdCard";
import { apiFetch } from "@/lib/api/client";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [district, setDistrict] = useState("Dhaka");
  const [upazila, setUpazila] = useState("Savar");
  const [isAvailable, setIsAvailable] = useState(true);

  const syncFromUser = () => {
    if (!user) return;
    setName(user.name);
    setAvatar(user.avatar || "");
    setBloodGroup(user.bloodGroup);
    setDistrict(user.district);
    setUpazila(user.upazila);
    setIsAvailable(user.isAvailable);
  };

  useEffect(() => {
    syncFromUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user) return null;
  const upazilas = UPAZILAS_BY_DISTRICT[district] || [];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/users/me", {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({
          name,
          avatar,
          bloodGroup,
          district,
          upazila,
          isAvailable,
        }),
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

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <DonorIdCard user={user} />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center justify-between border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">My Profile</h1>
          <p className="text-xs text-slate-500">Manage your donor details and availability</p>
        </div>
        {!editing ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Edit Profile
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              syncFromUser();
              setEditing(false);
            }}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
          >
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSave} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Name</label>
            <input
              type="text"
              disabled={!editing}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email (Always Read-only)
            </label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Avatar URL</label>
          <input
            type="url"
            disabled={!editing}
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Blood Group</label>
            <select
              disabled={!editing}
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">District</label>
            <select
              disabled={!editing}
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setUpazila(UPAZILAS_BY_DISTRICT[e.target.value]?.[0] || "");
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
            >
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Upazila</label>
            <select
              disabled={!editing}
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
            >
              {upazilas.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2.5 pt-2 text-sm text-slate-700">
          <input
            type="checkbox"
            disabled={!editing}
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-rose-700"
          />
          Show me in public donor search results (Available to donate)
        </label>

        {editing && (
          <div className="pt-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </form>
      </div>
    </div>
  );
}
