import { API_BASE_URL, clearAuthTokenCache, getAuthToken } from "../auth/auth-client";

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status: number, code = "REQUEST_FAILED", details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface ApiFetchOptions extends RequestInit {
  requireAuth?: boolean;
  skipAuthRetry?: boolean;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { requireAuth = false, skipAuthRetry = false, headers, signal, ...rest } = options;
  const reqHeaders = new Headers(headers);

  // Only send Content-Type when there is a body; avoids needless CORS preflights on GET.
  const hasBody = rest.body !== undefined && rest.body !== null;
  if (hasBody && !reqHeaders.has("Content-Type") && !(rest.body instanceof FormData)) {
    reqHeaders.set("Content-Type", "application/json");
  }

  if (requireAuth) {
    const token = skipAuthRetry ? await getAuthToken(true) : await getAuthToken();
    if (token) {
      reqHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: reqHeaders,
      credentials: "include",
      signal: signal ?? AbortSignal.timeout(20000),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError") {
      throw new ApiError("The request timed out. Please check your connection and try again.", 408, "TIMEOUT");
    }
    throw new ApiError(
      "Unable to reach the HEMORELAY server. Please check your connection and try again.",
      0,
      "NETWORK_ERROR"
    );
  }

  const json = (await res.json().catch(() => ({}))) as ApiResponse<T>;
  if (res.status === 401) {
    clearAuthTokenCache();
    // Cached token may have been revoked/expired before its exp claim: retry once with a fresh token.
    if (requireAuth && !skipAuthRetry) {
      return apiFetch<T>(path, { ...options, skipAuthRetry: true });
    }
  }

  if (!res.ok || !json.success) {
    const message =
      json.error?.message ||
      (res.status === 429
        ? "Too many requests. Please wait a moment and try again."
        : `Request failed with status ${res.status}`);
    throw new ApiError(message, res.status, json.error?.code, json.error?.details);
  }
  return json.data as T;
}
