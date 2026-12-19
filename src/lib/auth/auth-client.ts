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

export async function getAuthToken(): Promise<string | null> {
  try {
    const res = await authClient.token();
    if (res && "data" in res && res.data?.token) {
      return res.data.token;
    }
    return null;
  } catch {
    return null;
  }
}
