"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { authClient, clearAuthTokenCache } from "@/lib/auth/auth-client";
import { ApiError, apiFetch } from "@/lib/api/client";
import type { UserProfile } from "@/types";
import type { BloodGroup } from "@/data/bangladesh";

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  refreshUser: async () => {},
  logout: async () => {},
});

interface SessionUserShape {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  role?: string;
  status?: string;
  avatar?: string | null;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  isAvailable?: boolean;
  pausedUntil?: string | null;
  lastDonationDate?: string | null;
  createdAt?: string | null;
}

function buildFallbackProfile(raw: SessionUserShape): UserProfile {
  return {
    id: raw.id,
    email: raw.email,
    name: raw.name || raw.email.split("@")[0],
    avatar: raw.avatar ?? raw.image ?? null,
    role: raw.role === "admin" || raw.role === "volunteer" ? raw.role : "donor",
    status: raw.status === "blocked" ? "blocked" : "active",
    bloodGroup: (raw.bloodGroup || "O+") as BloodGroup,
    district: raw.district || "Dhaka",
    upazila: raw.upazila || "Savar",
    isAvailable: raw.isAvailable ?? true,
    pausedUntil: raw.pausedUntil ?? null,
    lastDonationDate: raw.lastDonationDate ?? null,
    nextEligibleDate: null,
    createdAt: raw.createdAt ?? null,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const sessionHook = authClient.useSession();
  const session = sessionHook.data;
  const sessionPending = sessionHook.isPending;
  const sessionRefetch = sessionHook.refetch;
  const sessionUser = session?.user as unknown as SessionUserShape | undefined;
  const sessionUserId = sessionUser?.id ?? null;

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [resolvedFor, setResolvedFor] = useState<string | null>(null);
  const sessionUserRef = useRef<SessionUserShape | undefined>(sessionUser);
  useEffect(() => {
    sessionUserRef.current = sessionUser;
  }, [sessionUser]);

  useEffect(() => {
    if (!sessionUserId) return;
    let cancelled = false;
    apiFetch<UserProfile>("/api/users/me", { requireAuth: true })
      .then((data) => {
        if (cancelled) return;
        setProfile(data);
        setResolvedFor(sessionUserId);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          setProfile(null);
        } else if (sessionUserRef.current) {
          // Transient API/network failure must not log a valid user out.
          setProfile(buildFallbackProfile(sessionUserRef.current));
        }
        setResolvedFor(sessionUserId);
      });
    return () => {
      cancelled = true;
    };
  }, [sessionUserId]);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<UserProfile>("/api/users/me", { requireAuth: true });
      setProfile(data);
      setResolvedFor(data.id);
    } catch (err) {
      // Only treat a real 401 as signed-out; keep any existing profile on transient failure.
      if (err instanceof ApiError && err.status === 401) {
        setProfile(null);
      }
    }
    try {
      if (typeof sessionRefetch === "function") await sessionRefetch();
    } catch {
      // Session refetch is best-effort
    }
  }, [sessionRefetch]);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      clearAuthTokenCache();
      setProfile(null);
      setResolvedFor(null);
      try {
        if (typeof sessionRefetch === "function") await sessionRefetch();
      } catch {
        // ignore
      }
    }
  }, [sessionRefetch]);

  const resolved = sessionUserId !== null && resolvedFor === sessionUserId;
  const user = sessionUserId && resolved ? profile : null;
  const loading = sessionPending || (sessionUserId !== null && !resolved);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
