"use client";

import { useCallback, useEffect, useState } from "react";
import { API_URL } from "./api";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

type Init = { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown; form?: FormData };

/** Calls the admin API with the session cookie. A 401 sends the admin to the sign-in page. */
export async function api<T = unknown>(path: string, init: Init = {}): Promise<T> {
  if (!API_URL) throw new ApiError("NEXT_PUBLIC_API_URL is not set, so the admin cannot reach the API.", 0);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: init.method ?? (init.body || init.form ? "POST" : "GET"),
      credentials: "include",
      headers: init.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: init.form ?? (init.body !== undefined ? JSON.stringify(init.body) : undefined),
    });
  } catch {
    throw new ApiError("Cannot reach the server. Check that the API is running.", 0);
  }
  if (res.status === 401 && !path.startsWith("/api/admin/auth/login")) {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    // Full reload on purpose: drops any admin data held in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = `/admin/login?next=${next}`;
    throw new ApiError("Please sign in.", 401);
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fields = body.fields as Record<string, string> | undefined;
    const msg = (fields && Object.values(fields)[0]) || body.error || `Request failed (${res.status}).`;
    throw new ApiError(msg, res.status, fields);
  }
  return body as T;
}

/** Loads a GET endpoint; `reload()` fetches it again after a change. */
export function useApi<T>(path: string | null) {
  const [tick, setTick] = useState(0);
  const key = path ? `${path}#${tick}` : null;
  // The last finished request. Its data stays visible while the next one loads.
  const [result, setResult] = useState<{ key: string; data: T | null; error: string | null } | null>(null);

  useEffect(() => {
    if (!path || !key) return;
    let live = true;
    api<T>(path)
      .then((d) => live && setResult({ key, data: d, error: null }))
      .catch((e: Error) => live && setResult((r) => ({ key, data: r?.data ?? null, error: e.message })));
    return () => {
      live = false;
    };
  }, [path, key]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const setData = useCallback((d: T) => setResult((r) => ({ key: r?.key ?? "", data: d, error: null })), []);
  return {
    data: result?.data ?? null,
    error: result?.key === key ? result.error : null,
    loading: key !== null && result?.key !== key,
    reload,
    setData,
  };
}
