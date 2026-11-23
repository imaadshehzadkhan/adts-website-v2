"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track, type EventType } from "@/lib/analytics";
import { CONSENT_EVENT } from "@/lib/consent";

const CONSULT = /consult|enquir|get in touch|talk to us|request a demo|start a project|discuss this|book a/i;
const DEPTHS = [25, 50, 75, 100];

/* Page views on every route change, plus a single click listener that
   classifies link and button clicks. Clicks inside [data-track="off"]
   (e.g. form chips, which are tracked as service selections) are skipped.
   Per page it also records how far the visitor scrolled (25/50/75/100%),
   which named sections they actually saw, and on leaving, how long the page
   was in front of them. */
export default function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    const t = setTimeout(() => track("page_view", document.title.split(" — ")[0] || pathname), 50);

    // ── engagement for this page ──
    const reached = new Set<number>();
    let maxDepth = 0;
    let visibleMs = 0;
    let shownAt = document.visibilityState === "visible" ? Date.now() : 0;
    let left = false;

    const onScroll = () => {
      const doc = document.documentElement;
      const room = doc.scrollHeight - window.innerHeight;
      const depth = room <= 0 ? 100 : Math.min(100, Math.round((window.scrollY / room) * 100));
      maxDepth = Math.max(maxDepth, depth);
      for (const d of DEPTHS) {
        if (depth >= d && !reached.has(d)) { reached.add(d); track("scroll_depth", `${d}%`, { depth: d }); }
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") { if (shownAt) visibleMs += Date.now() - shownAt; shownAt = 0; leave(); }
      else shownAt = Date.now();
    };
    const leave = () => {
      if (left) return;
      const seconds = Math.round((visibleMs + (shownAt ? Date.now() - shownAt : 0)) / 1000);
      if (seconds < 1) return;
      left = true;
      track("page_leave", document.title.split(" — ")[0] || pathname, { seconds: Math.min(seconds, 3600), depth: maxDepth });
    };

    // sections count as "seen" once a third of them has been on screen
    const seen = new Set<string>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const id = (e.target as HTMLElement).id;
        if (e.isIntersecting && id && !seen.has(id)) { seen.add(id); track("section_view", id, { section: id }); io.unobserve(e.target); }
      }
    }, { threshold: 0.33 });
    const observe = setTimeout(() => document.querySelectorAll("main section[id], section[id]").forEach((s) => io.observe(s)), 400);

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", leave);
    return () => {
      clearTimeout(t); clearTimeout(observe); io.disconnect();
      leave();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", leave);
    };
  }, [pathname]);

  useEffect(() => {
    // the visitor just opted in: count the page they're on
    const onConsent = (e: Event) => { if ((e as CustomEvent).detail === "granted") track("page_view", document.title.split(" — ")[0]); };
    window.addEventListener(CONSENT_EVENT, onConsent);

    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("a, button");
      if (!el || el.closest('[data-track="off"]') || el.closest("form input, form textarea")) return;
      const href = el.getAttribute("href") ?? "";
      const label = (el.dataset.trackLabel ?? el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
      if (!label && !href) return;
      let type: EventType = "click";
      if (el.dataset.track && ["consultation_click", "whatsapp_click", "service_select"].includes(el.dataset.track)) type = el.dataset.track as EventType;
      else if (href.includes("wa.me/")) type = "whatsapp_click";
      else if (href.startsWith("tel:")) type = "phone_click";
      else if (href.startsWith("mailto:")) type = "email_click";
      else if (/^\/contact\/?($|#)/.test(href) || (el.tagName === "A" && CONSULT.test(label))) type = "consultation_click";
      else if (/^https?:\/\//.test(href) && !href.includes(window.location.host)) type = "outbound_click";
      track(type, label || href, href ? { href } : undefined);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => { window.removeEventListener(CONSENT_EVENT, onConsent); document.removeEventListener("click", onClick, { capture: true }); };
  }, []);

  return null;
}
