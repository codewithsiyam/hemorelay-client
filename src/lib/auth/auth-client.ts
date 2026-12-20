import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined" ? window.location.origin : API_BASE_URL,
  plugins: [jwtClient()],
});

interface CachedToken {
  token: string;
  expiresAt: number;
}

let cachedToken: CachedToken | null = null;
let tokenRequest: Promise<string | null> | null = null;

function readJwtExpiry(token: string): number | null {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart || typeof atob === "undefined") return null;
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(normalized)) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function clearAuthTokenCache(): void {
  cachedToken = null;
}

/**
 * Returns a short-lived JWT from Better Auth, cached until 60s before expiry.
 * Concurrent callers share one token request to avoid request floods.
 */
export async function getAuthToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh && cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.token;
  }
  if (!forceRefresh && tokenRequest) {
    return tokenRequest;
  }

  const request = (async () => {
    try {
      const res = await authClient.token();
      if (res && "data" in res && res.data?.token) {
        const token = res.data.token;
        const expiry = readJwtExpiry(token) ?? Date.now() + 50 * 60 * 1000;
        cachedToken = { token, expiresAt: expiry - 60 * 1000 };
        return token;
      }
      cachedToken = null;
      return null;
    } catch {
      cachedToken = null;
      return null;
    } finally {
      tokenRequest = null;
    }
  })();

  tokenRequest = request;
  return request;
}
