/** Base URL of gitanjali-api, as seen from the browser. */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

/**
 * Turns a stored image path into a URL the browser can load.
 * "/uploads/..." comes from the API; "/images/..." lives in this app's public folder.
 */
export function mediaUrl(u?: string | null): string | undefined {
  if (!u) return undefined;
  if (/^https?:\/\//.test(u)) return u;
  if (u.startsWith("/uploads/")) return API_URL ? `${API_URL}${u}` : undefined;
  return u;
}
