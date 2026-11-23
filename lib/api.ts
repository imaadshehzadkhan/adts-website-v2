/* Client for the PHP API. In production it lives at /api on the same domain;
   in development it runs on its own port (see .env.development). */

export const API_BASE = (process.env.NEXT_PUBLIC_API_BASE ?? "/api").replace(/\/$/, "");

export type ApiError = { ok: false; error: string; fields?: Record<string, string>; code?: string; status: number };

/* Public endpoints: JSON sent as text/plain so the browser needs no CORS preflight. */
export async function publicPost<T>(path: string, body: unknown, timeoutMs?: number): Promise<(T & { ok: true }) | ApiError> {
  try {
    const signal = timeoutMs ? AbortSignal.timeout(timeoutMs) : undefined;
    const res = await fetch(`${API_BASE}/${path}`, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(body), signal });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) return { ok: false, error: data.error ?? "Something went wrong. Please try again.", fields: data.fields, code: data.code, status: res.status };
    return data;
  } catch {
    return { ok: false, error: "We couldn't reach our server. Please check your connection and try again.", status: 0 };
  }
}

export async function publicGet<T>(path: string): Promise<(T & { ok: true }) | ApiError> {
  try {
    const res = await fetch(`${API_BASE}/${path}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) return { ok: false, error: data.error ?? "Something went wrong.", status: res.status };
    return data;
  } catch {
    return { ok: false, error: "We couldn't reach our server.", status: 0 };
  }
}
