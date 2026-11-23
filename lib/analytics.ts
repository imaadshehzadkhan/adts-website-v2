/* Anonymous journey analytics. Sends nothing once the visitor turns analytics
   off (or sends Global Privacy Control), and never sends anything typed into a form — only that a form
   was opened, started or abandoned. */

import { API_BASE } from "./api";
import { analyticsAllowed } from "./consent";

export type EventType =
  | "page_view" | "click" | "consultation_click" | "whatsapp_click" | "service_select"
  | "form_open" | "form_start" | "form_abandon" | "form_submit"
  | "assistant_open" | "assistant_query" | "assistant_fallback"
  | "form_error" | "phone_click" | "email_click" | "outbound_click"
  | "scroll_depth" | "section_view" | "page_leave";

type Meta = { form?: string; label?: string; href?: string; service?: string; audience?: string; source?: string; fields?: number; answered?: boolean; qa?: number; seconds?: number; depth?: number; section?: string };
type Queued = { t: EventType; n?: string; p: string; m?: Meta; ts: number };

const SESSION_GAP = 30 * 60 * 1000; // a new visit after 30 minutes of inactivity
let queue: Queued[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let pendingFresh = false; // a new visit started and its first batch hasn't been sent yet

const uuid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16));

/* Random, anonymous identifiers. Only created once the visitor has opted in. */
function ids(): { vid: string; sid: string } {
  let vid = localStorage.getItem("adts:vid");
  if (!vid) { vid = uuid(); localStorage.setItem("adts:vid", vid); }
  const now = Date.now();
  let sess: { id: string; last: number } | null = null;
  try { sess = JSON.parse(localStorage.getItem("adts:sid") ?? "null"); } catch { sess = null; }
  if (!sess || now - sess.last > SESSION_GAP) { sess = { id: uuid(), last: now }; pendingFresh = true; landing = window.location.pathname; }
  sess.last = now;
  localStorage.setItem("adts:sid", JSON.stringify(sess));
  return { vid, sid: sess.id };
}

/** The current anonymous session id, or null when analytics is off. */
export function currentSessionId(): string | null {
  if (!analyticsAllowed()) return null;
  try { return ids().sid; } catch { return null; }
}

let landing: string | null = null;
function context(fresh: boolean) {
  const url = new URL(window.location.href);
  if (landing === null) landing = url.pathname;
  return {
    now: Date.now(),
    w: window.innerWidth,
    landing,
    ref: fresh ? document.referrer : "",
    utm_source: url.searchParams.get("utm_source") ?? undefined,
    utm_medium: url.searchParams.get("utm_medium") ?? undefined,
    utm_campaign: url.searchParams.get("utm_campaign") ?? undefined,
  };
}

function flush(useBeacon = false) {
  if (timer) { clearTimeout(timer); timer = null; }
  if (!queue.length || !analyticsAllowed()) { queue = []; return; }
  let id;
  try { id = ids(); } catch { queue = []; return; }
  const fresh = pendingFresh;
  pendingFresh = false;
  const body = JSON.stringify({ consent: true, sid: id.sid, vid: id.vid, events: queue.splice(0, 40), ctx: context(fresh) });
  const url = `${API_BASE}/track.php`;
  if (useBeacon && navigator.sendBeacon) {
    navigator.sendBeacon(url, new Blob([body], { type: "text/plain" }));
  } else {
    fetch(url, { method: "POST", body, headers: { "Content-Type": "text/plain" }, keepalive: true }).catch(() => {});
  }
  if (queue.length) flush(useBeacon);
}

/** Record an event (no-op when analytics is off). */
export function track(t: EventType, name?: string, meta?: Meta) {
  if (typeof window === "undefined" || !analyticsAllowed()) return;
  queue.push({ t, n: name?.slice(0, 160), p: window.location.pathname, m: meta, ts: Date.now() });
  if (t === "form_submit" || t === "form_abandon" || t === "page_leave") { flush(true); return; }
  if (!timer) timer = setTimeout(() => flush(), 2500);
}

export function flushNow() { flush(true); }

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => flush(true));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(true); });
}

/* ───────── Form funnel helper ───────── */

/** Tracks open → start → submit/abandon for one form, without reading any values. */
export function formTracker(form: string, label: string) {
  let started = false, submitted = false, opened = false;
  const touched = new Set<string>();
  const t0 = Date.now();
  return {
    open() { if (!opened) { opened = true; track("form_open", label, { form }); } },
    field(name: string) {
      touched.add(name);
      if (!started) { started = true; track("form_start", label, { form }); }
    },
    // the server records the submission itself (linked to the enquiry), so only stop the abandon event here
    submitted() { submitted = true; },
    /** the visitor tried to send but the form was incomplete or rejected (no values are sent) */
    error(fields: number) { track("form_error", label, { form, fields }); },
    leave() {
      if (started && !submitted) {
        submitted = true; // only once
        track("form_abandon", label, { form, fields: touched.size, seconds: Math.round((Date.now() - t0) / 1000) });
      }
    },
  };
}
