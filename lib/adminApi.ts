/* Dashboard API client: cookie session + CSRF header on every change. */

import { API_BASE } from "./api";

let csrf = "";
export const setCsrf = (t: string) => { csrf = t; };
export const SIGNED_OUT_EVENT = "adts:admin:signed-out";

export class AdminError extends Error {
  constructor(message: string, public status: number, public fields?: Record<string, string>) { super(message); }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/admin/${path}`, { ...init, credentials: "include", headers: { ...(init.body ? { "Content-Type": "application/json" } : {}), ...(csrf ? { "X-CSRF-Token": csrf } : {}), ...init.headers } });
  } catch {
    throw new AdminError("Can't reach the server. Check your connection.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "login.php") window.dispatchEvent(new CustomEvent(SIGNED_OUT_EVENT));
  if (!res.ok || data.ok === false) throw new AdminError(data.error ?? "Something went wrong.", res.status, data.fields);
  return data as T;
}

export const adminGet = <T>(path: string, params?: Record<string, string | number | undefined | null>) => {
  const qs = params ? new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => [k, String(v)])).toString() : "";
  return request<T>(qs ? `${path}?${qs}` : path);
};

export const adminPost = <T>(path: string, body: unknown) => request<T>(path, { method: "POST", body: JSON.stringify(body) });

export const exportUrl = (params: Record<string, string>) =>
  `${API_BASE}/admin/export.php?${new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString()}`;

/* ───────── Types ───────── */

export type User = { id: number; name: string; email: string; role: "admin" | "member" };
export type TeamMember = User & { active: boolean; last_login_at: string | null; open_leads: number };
export type LeadStatus = "new" | "contacted" | "qualified" | "proposal" | "won" | "lost" | "spam";
export type Lead = {
  id: number; ref: string; created_at: string; updated_at: string; name: string; email: string | null; phone: string | null;
  organisation: string | null; audience: string | null; services: string[]; message: string; source: string; page: string | null;
  status: LeadStatus; assigned_to: number | null; assigned_name: string | null; follow_up_at: string | null; spam_score: number; has_journey: boolean;
};
export type TrackedEvent = { at: string; type: string; name: string | null; path: string | null; meta: Record<string, unknown> | null; session_id?: string };
export type Activity = { at: string; kind: string; body: string | null; by: string | null };
export type LeadDetail = {
  lead: Lead; activity: Activity[];
  journey: null | { session_id: string; first_seen: string; visits: number; landing: string; source: string; device: string; browser: string; os: string; events: TrackedEvent[] };
};
export type SessionRow = {
  session_id: string; started_at: string; duration: number; landing: string; source: string; device: string; browser: string; os: string;
  page_views: number; events: number; visit_number: number; flags: string[]; lead: { id: number; name: string; status: LeadStatus } | null;
};
export type Overview = {
  range: { from: string; to: string };
  kpis: Record<string, number>;
  series: { date: string; sessions: number; leads: number }[];
  funnel: { step: string; count: number }[];
  top_pages: { path: string; views: number; sessions: number }[];
  top_clicks: { type: string; name: string; clicks: number; sessions: number }[];
  services: { name: string; selections: number; sessions: number }[];
  sources: { source: string; sessions: number; leads: number }[];
  devices: { device: string; sessions: number }[];
  pipeline: Record<string, number>;
  lead_sources: Record<string, number>;
  previous: Record<string, number>;
  live: number;
  engagement: { avg_seconds: number; avg_depth: number; measured_pages: number; bounce_rate: number; phone_clicks: number; email_clicks: number; outbound_clicks: number };
  page_engagement: { path: string; leaves: number; seconds: number; depth: number }[];
  depth_reach: { depth: number; pages: number }[];
  sections_seen: { name: string; sessions: number }[];
  forms: { key: string; label: string; opened: number; started: number; errors: number; abandoned: number; submitted: number | null; completion: number | null; abandon_seconds: number | null }[];
  contact_methods: { method: string; count: number }[];
  hours: number[];
  recent_leads: { id: number; created_at: string; name: string; organisation: string | null; services: string | null; source: string; status: string }[];
};
export type QA = { id: number; question: string; answer: string; keywords: string; alternatives: string; recommend: string; cta_label: string | null; cta_href: string | null; active: boolean; sort_order: number; hits: number };
