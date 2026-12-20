import { API_BASE_URL } from "@/lib/auth/auth-client";
import { ApiError } from "./client";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateAvatarFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Please choose a JPEG, PNG, or WebP image.";
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return "Image is too large. Maximum size is 2 MB.";
  }
  return null;
}

/**
 * Uploads an avatar image through the HEMORELAY server (which validates the
 * file signature and forwards it to ImageBB). Returns the hosted image URL.
 */
export async function uploadAvatarFile(file: File): Promise<string> {
  const validationError = validateAvatarFile(file);
  if (validationError) throw new ApiError(validationError, 400, "INVALID_FILE");

  const formData = new FormData();
  formData.append("avatar", file);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/api/uploads/avatar`, {
      method: "POST",
      body: formData,
      credentials: "include",
      signal: AbortSignal.timeout(25000),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError") {
      throw new ApiError("Image upload timed out. Please try again.", 408, "TIMEOUT");
    }
    throw new ApiError(
      "Unable to reach the HEMORELAY server for upload. Check your connection.",
      0,
      "NETWORK_ERROR"
    );
  }

  const json = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    data?: { url?: string };
    error?: { message?: string; code?: string };
  };

  if (!res.ok || !json.success || !json.data?.url) {
    throw new ApiError(
      json.error?.message || "Avatar upload failed. Please try again.",
      res.status,
      json.error?.code || "UPLOAD_FAILED"
    );
  }
  return json.data.url;
}
