/**
 * Tiny client for the PADIPS Express API.
 * In production the API is served from the same domain (Nginx proxies /api), so no base URL is needed.
 * Set VITE_API_URL only if the API lives on another domain.
 */
const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  const isForm = typeof FormData !== 'undefined' && opts.body instanceof FormData;
  const res = await fetch(`${BASE}${path}`, {
    method: opts.method ?? (opts.body ? 'POST' : 'GET'),
    credentials: 'include',
    headers: opts.body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
    body: opts.body ? (isForm ? (opts.body as FormData) : JSON.stringify(opts.body)) : undefined,
    signal: opts.signal,
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) throw new ApiError((data as { error?: string })?.error || `Request failed (${res.status})`, res.status);
  return data as T;
}

/** Absolute URL for an uploaded image path like /uploads/2026-12/x.jpg. */
export const mediaUrl = (u?: string) => (!u ? '' : u.startsWith('/uploads/') ? `${BASE}${u}` : u);
