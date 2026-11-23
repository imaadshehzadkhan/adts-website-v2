"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, ShieldCheck } from "lucide-react";
import { getConsent, OPEN_SETTINGS_EVENT, setConsent, type Consent } from "@/lib/consent";

const EASE = [0.16, 1, 0.3, 1] as const;

/* Privacy settings panel. It never pops up by itself: it opens only from the
   footer's "Privacy settings" or the privacy page, where visitors can turn
   anonymous analytics off (or allow assistant questions to be kept). */
export default function ConsentBanner() {
  const [open, setOpen] = useState(false);
  // only shown inside the banner, which never renders on the server
  const [current, setCurrent] = useState<Consent>(() => (typeof window === "undefined" ? "unset" : getConsent()));

  useEffect(() => {
    const reopen = () => { setCurrent(getConsent()); setOpen(true); };
    window.addEventListener(OPEN_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, reopen);
  }, []);

  const choose = (v: "granted" | "denied") => { setConsent(v); setCurrent(v); setOpen(false); };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cb"
          role="dialog"
          aria-live="polite"
          aria-label="Privacy choices"
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.98 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <div className="cb-head">
            <span className="cb-ic"><ShieldCheck size={18} strokeWidth={2} /></span>
            <b>Privacy settings</b>
          </div>
          <p>
            We use <b>anonymous analytics</b>{" "}— which pages and buttons help visitors — to improve this site. No cookies, we never record
            what you type into forms, and we can&rsquo;t tell who you are.
          </p>
          <p className="cb-now"><BarChart3 size={13} /> Analytics is currently <b>{current === "denied" ? "off" : "on"}</b>.</p>
          <div className="cb-actions">
            <button type="button" className="cb-btn primary" onClick={() => choose("granted")}>Keep analytics on</button>
            <button type="button" className="cb-btn" onClick={() => choose("denied")}>Turn off</button>
            <Link href="/privacy/" className="cb-link" onClick={() => setOpen(false)}>Privacy notice</Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
