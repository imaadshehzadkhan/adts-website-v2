/* Analytics preference, stored only in the visitor's browser. Anonymous journey analytics
   (no cookies, nothing typed into forms) is on unless the visitor turns it off in
   "Privacy settings" or their browser sends a Global Privacy Control signal.
   Questions typed into the assistant are only kept when the visitor explicitly allows it. */

export type Consent = "granted" | "denied" | "unset";

const KEY = "adts:consent";
export const CONSENT_VERSION = "2026-10";
export const CONSENT_EVENT = "adts:consent";
export const OPEN_SETTINGS_EVENT = "adts:consent:open";

export function getConsent(): Consent {
  if (typeof window === "undefined") return "unset";
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const v = JSON.parse(raw) as { value: Consent; version: string };
      if (v.version === CONSENT_VERSION && (v.value === "granted" || v.value === "denied")) return v.value;
    }
  } catch { /* storage unavailable */ }
  const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
  return gpc ? "denied" : "unset";
}

export function setConsent(value: "granted" | "denied") {
  try { localStorage.setItem(KEY, JSON.stringify({ value, version: CONSENT_VERSION, at: new Date().toISOString() })); } catch { /* storage unavailable */ }
  if (value === "denied") {
    // forget the anonymous identifiers straight away
    try { localStorage.removeItem("adts:vid"); localStorage.removeItem("adts:sid"); } catch { /* storage unavailable */ }
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

export const analyticsAllowed = () => getConsent() !== "denied";
/** Typed assistant questions are kept only after an explicit "allow". */
export const questionLoggingAllowed = () => getConsent() === "granted";

export function openConsentSettings() {
  window.dispatchEvent(new CustomEvent(OPEN_SETTINGS_EVENT));
}
