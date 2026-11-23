"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { publicGet, publicPost } from "@/lib/api";
import { currentSessionId } from "@/lib/analytics";
import { analyticsAllowed } from "@/lib/consent";

export type EnquiryInput = {
  name: string;
  email: string;
  phone: string;
  organisation?: string;
  audience?: string;
  services?: string[];
  message: string;
  consent: boolean;
  website?: string; // honeypot — must stay empty
};

export type EnquirySource = "contact_form" | "assistant" | "services_explorer";

/* Fetches the anti-bot form token on mount and sends enquiries to /api/enquiry.php. */
export function useEnquiry(source: EnquirySource) {
  const token = useRef<string>("");
  const [state, setState] = useState<{ sending: boolean; ref: string; error: string; fields: Record<string, string> }>({ sending: false, ref: "", error: "", fields: {} });

  const loadToken = useCallback(async () => {
    const r = await publicGet<{ token: string }>("enquiry.php");
    if (r.ok) token.current = r.token;
  }, []);

  useEffect(() => { loadToken(); }, [loadToken]);

  const send = useCallback(async (input: EnquiryInput) => {
    setState((s) => ({ ...s, sending: true, error: "", fields: {} }));
    if (!token.current) await loadToken();
    const analytics = analyticsAllowed();
    const r = await publicPost<{ ref: string }>("enquiry.php", {
      ...input,
      token: token.current,
      source,
      page: window.location.pathname,
      analytics,
      sid: analytics ? currentSessionId() : undefined,
    });
    if (r.ok) {
      setState({ sending: false, ref: r.ref, error: "", fields: {} });
      return r.ref;
    }
    if (r.code === "token") await loadToken();
    setState({ sending: false, ref: "", error: r.error, fields: r.fields ?? {} });
    return null;
  }, [loadToken, source]);

  const reset = useCallback(() => { setState({ sending: false, ref: "", error: "", fields: {} }); loadToken(); }, [loadToken]);

  return { ...state, send, reset };
}
