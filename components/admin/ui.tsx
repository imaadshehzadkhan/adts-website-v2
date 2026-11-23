"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownToLine, Bot, CircleHelp, ClipboardList, Clock, ExternalLink, Eye, FileCheck2, FileWarning, Mail, MessageCircle, MousePointerClick, Phone, PenLine, Send, Sparkles, Tag, X,
} from "lucide-react";
import type { LeadStatus, TrackedEvent } from "@/lib/adminApi";

/* ───────── formatting ───────── */

export const fmtDate = (iso: string | null, withTime = true) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("en-IN", { day: "numeric", month: "short", year: d.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined, ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}) });
};
export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit" });
export const fmtNum = (n: number) => n.toLocaleString("en-IN");
export const fmtDur = (s: number) => (s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`);
export const ago = (iso: string) => {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
};
export const SOURCE_LABEL: Record<string, string> = { contact_form: "Contact form", assistant: "ADTS Assistant", services_explorer: "Services Explorer" };

/* ───────── status ───────── */

export const STATUSES: { key: LeadStatus; label: string }[] = [
  { key: "new", label: "New" }, { key: "contacted", label: "Contacted" }, { key: "qualified", label: "Qualified" },
  { key: "proposal", label: "Proposal sent" }, { key: "won", label: "Won" }, { key: "lost", label: "Lost" }, { key: "spam", label: "Spam" },
];
export const statusLabel = (s: string) => STATUSES.find((x) => x.key === s)?.label ?? s;
export function StatusChip({ status }: { status: string }) {
  return <span className={`ad-status s-${status}`}><i />{statusLabel(status)}</span>;
}

/* ───────── layout bits ───────── */

export function Drawer({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: React.ReactNode; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="ad-scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className={`ad-drawer${wide ? " wide" : ""}`} role="dialog" aria-modal="true" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 36 }}>
            <header className="ad-drawer-head">
              <div>{title}</div>
              <button type="button" className="ad-icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
            </header>
            <div className="ad-drawer-body">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function Card({ title, sub, children, className = "", action }: { title?: string; sub?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={`ad-card ${className}`}>
      {(title || action) && <div className="ad-card-head"><div>{title && <h3>{title}</h3>}{sub && <p>{sub}</p>}</div>{action}</div>}
      {children}
    </section>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="ad-empty">{children}</p>;
}

export function Spinner() { return <span className="ad-spin" aria-label="Loading" />; }

/* ───────── charts ───────── */

/* Single-series vertical bars over time, with a hover tooltip. */
export function DayBars({ data, label, valueKey }: { data: { date: string; [k: string]: number | string }[]; label: string; valueKey: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const values = data.map((d) => Number(d[valueKey]) || 0);
  const max = Math.max(1, ...values);
  const ticks = [max, Math.round(max / 2), 0].filter((v, i, a) => a.indexOf(v) === i);
  const total = values.reduce((a, b) => a + b, 0);
  return (
    <div className="ad-chart">
      <div className="ad-chart-total"><b>{fmtNum(total)}</b> {label.toLowerCase()}</div>
      <div className="ad-chart-plot" onMouseLeave={() => setHover(null)}>
        <div className="ad-chart-grid" aria-hidden="true">{ticks.map((t) => <span key={t} style={{ bottom: `${(t / max) * 100}%` }}><em>{t}</em></span>)}</div>
        <div className="ad-chart-bars" role="img" aria-label={`${label} per day, ${total} in total`}>
          {data.map((d, i) => (
            <div key={d.date} className={`ad-bar-slot${hover === i ? " on" : ""}`} onMouseEnter={() => setHover(i)}>
              <span className="ad-bar" style={{ height: `${(values[i] / max) * 100}%` }} />
            </div>
          ))}
        </div>
        {hover !== null && (
          <div className="ad-tip" style={{ left: `${((hover + 0.5) / data.length) * 100}%` }}>
            <small>{new Date(data[hover].date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</small>
            <b>{fmtNum(values[hover])}</b> {label.toLowerCase()}
          </div>
        )}
      </div>
      <div className="ad-chart-x" aria-hidden="true">
        <span>{new Date(data[0]?.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
        <span>{new Date(data[data.length - 1]?.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
      </div>
    </div>
  );
}

/* Ranked horizontal bars (one series). */
export function RankBars({ rows, empty }: { rows: { label: string; value: number; sub?: string }[]; empty: string }) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="ad-rank">
      {rows.map((r) => (
        <li key={r.label} title={`${r.label}: ${r.value}${r.sub ? ` · ${r.sub}` : ""}`}>
          <div className="ad-rank-top"><span className="ad-rank-label">{r.label}</span><b>{fmtNum(r.value)}</b></div>
          <div className="ad-rank-track"><span style={{ width: `${(r.value / max) * 100}%` }} /></div>
          {r.sub && <small>{r.sub}</small>}
        </li>
      ))}
    </ul>
  );
}

/* ───────── journey timeline ───────── */

const EVENT_UI: Record<string, { icon: typeof Eye; label: string; tone?: string }> = {
  page_view: { icon: Eye, label: "Viewed page" },
  click: { icon: MousePointerClick, label: "Clicked" },
  consultation_click: { icon: CircleHelp, label: "Consultation click", tone: "hi" },
  whatsapp_click: { icon: MessageCircle, label: "WhatsApp click", tone: "wa" },
  service_select: { icon: Tag, label: "Selected" },
  form_open: { icon: ClipboardList, label: "Opened form" },
  form_start: { icon: PenLine, label: "Started form" },
  form_abandon: { icon: FileWarning, label: "Left form unfinished", tone: "warn" },
  form_submit: { icon: FileCheck2, label: "Sent enquiry", tone: "ok" },
  assistant_open: { icon: Bot, label: "Opened ADTS Assistant" },
  assistant_query: { icon: Sparkles, label: "Asked the assistant" },
  assistant_fallback: { icon: Send, label: "Assistant offered the enquiry form", tone: "warn" },
  form_error: { icon: FileWarning, label: "Tried to send an incomplete form", tone: "warn" },
  phone_click: { icon: Phone, label: "Tapped to call", tone: "hi" },
  email_click: { icon: Mail, label: "Clicked the email address", tone: "hi" },
  outbound_click: { icon: ExternalLink, label: "Opened an external link" },
  scroll_depth: { icon: ArrowDownToLine, label: "Scrolled" },
  section_view: { icon: Eye, label: "Saw section" },
  page_leave: { icon: Clock, label: "Left the page" },
};

export function Timeline({ events: all }: { events: TrackedEvent[] }) {
  // scroll milestones are summed up by "Left the page", so they'd only add noise here
  const events = all.filter((e) => e.type !== "scroll_depth");
  if (!events.length) return <Empty>No activity recorded.</Empty>;
  // number the visits when a journey spans several sessions
  const visitNo: (number | null)[] = [];
  for (let i = 0, n = 1; i < events.length; i++) {
    const isNew = i > 0 && !!events[i].session_id && events[i].session_id !== events[i - 1].session_id;
    if (isNew) n++;
    visitNo.push(isNew ? n : null);
  }
  return (
    <ol className="ad-tl">
      {events.map((e, i) => {
        const ui = EVENT_UI[e.type] ?? { icon: Mail, label: e.type };
        const Icon = ui.icon;
        const visit = visitNo[i];
        const meta = e.meta ?? {};
        const detail = e.type === "assistant_query" ? (meta.answered ? `Answered: “${e.name}”` : "Couldn’t answer — offered enquiry form")
          : e.type === "form_abandon" ? `${e.name} · ${meta.fields ?? 0} field(s) touched, ${meta.seconds ?? "?"}s`
          : e.type === "page_leave" ? `${e.name} · ${fmtDur(Number(meta.seconds ?? 0))} on page, scrolled ${meta.depth ?? 0}%`
          : e.type === "scroll_depth" ? `${meta.depth ?? e.name}% of the page`
          : e.type === "form_error" ? `${e.name}${meta.fields ? ` · ${meta.fields} required field(s) missing` : ""}`
          : e.type === "service_select" ? `${e.name}${meta.audience && meta.audience !== e.name ? ` · ${meta.audience}` : ""}`
          : e.name;
        return (
          <li key={i} className={ui.tone ? `t-${ui.tone}` : ""}>
            {visit && <div className="ad-tl-visit">Visit {visit}</div>}
            <span className="ad-tl-ic"><Icon size={14} /></span>
            <div className="ad-tl-body">
              <div><b>{ui.label}</b> {detail && <span>{detail}</span>}</div>
              <small>{fmtDate(e.at)}{e.path ? ` · ${e.path}` : ""}</small>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
