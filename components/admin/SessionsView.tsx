"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, ArrowRight, CircleHelp, ClipboardList, FileWarning, MessageCircle, Monitor, PenLine, Smartphone, Sparkles, Tablet, Tag } from "lucide-react";
import { adminGet, type SessionRow, type TrackedEvent } from "@/lib/adminApi";
import { Drawer, Empty, Spinner, StatusChip, Timeline, fmtDate, fmtDur } from "./ui";

const PAGE = 50;
const FLAG_UI: Record<string, { icon: typeof Tag; label: string }> = {
  service_select: { icon: Tag, label: "Selected a service" },
  consultation_click: { icon: CircleHelp, label: "Consultation click" },
  whatsapp_click: { icon: MessageCircle, label: "WhatsApp click" },
  assistant_open: { icon: Sparkles, label: "Used the assistant" },
  form_open: { icon: ClipboardList, label: "Opened a form" },
  form_start: { icon: PenLine, label: "Started a form" },
  form_abandon: { icon: FileWarning, label: "Left a form unfinished" },
};
const DEVICE_ICON = { mobile: Smartphone, tablet: Tablet, desktop: Monitor } as const;

type Detail = {
  session: { session_id: string; started_at: string; duration: number; landing: string; referrer: string | null; utm: Record<string, string>; device: string; browser: string; os: string; page_views: number; lead: SessionRow["lead"] };
  events: TrackedEvent[];
  visits: { session_id: string; started_at: string; page_views: number; converted: boolean }[];
};

export default function SessionsView({ range, initial, openLead }: { range: { from: string; to: string }; initial: Record<string, string>; openLead: (id: number) => void }) {
  const [f, setF] = useState({ stage: initial.stage ?? "", converted: "", device: "", source: "" });
  const [rows, setRows] = useState<SessionRow[] | null>(null);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    adminGet<{ ok: true; total: number; sessions: SessionRow[] }>("sessions.php", { ...range, ...f, limit: PAGE, offset })
      .then((r) => { setRows(r.sessions); setTotal(r.total); setError(""); })
      .catch((e) => setError(e.message));
  }, [range, f, offset]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!open) return;
    adminGet<Detail & { ok: true }>("session.php", { id: open }).then(setDetail).catch((e) => setError(e.message));
  }, [open]);

  const set = (k: keyof typeof f, v: string) => { setOffset(0); setF((x) => ({ ...x, [k]: v })); };

  return (
    <div className="ad-stack">
      <div className="ad-filters">
        <select value={f.stage} onChange={(e) => set("stage", e.target.value)} aria-label="Furthest step">
          <option value="">Any activity</option>
          <option value="service_select">Selected a service</option>
          <option value="consultation_click">Clicked a consultation button</option>
          <option value="whatsapp_click">Clicked WhatsApp</option>
          <option value="assistant_open">Used the assistant</option>
          <option value="form_open">Opened an enquiry form</option>
          <option value="form_start">Started an enquiry form</option>
          <option value="abandoned">Abandoned a form</option>
        </select>
        <select value={f.converted} onChange={(e) => set("converted", e.target.value)} aria-label="Converted">
          <option value="">All sessions</option><option value="1">Sent an enquiry</option><option value="0">Didn&rsquo;t send an enquiry</option>
        </select>
        <select value={f.device} onChange={(e) => set("device", e.target.value)} aria-label="Device">
          <option value="">All devices</option><option value="mobile">Mobile</option><option value="tablet">Tablet</option><option value="desktop">Desktop</option>
        </select>
        <input className="ad-input" value={f.source} onChange={(e) => set("source", e.target.value)} placeholder="Source (e.g. google, instagram, Direct)" aria-label="Source" />
        <span className="ad-muted">{total} session{total === 1 ? "" : "s"}</span>
      </div>

      {error && <p className="ad-error"><AlertCircle size={16} /> {error}</p>}
      {!rows ? <div className="ad-loading"><Spinner /></div> : !rows.length ? <Empty>No sessions match these filters. Only visitors who allowed analytics appear here.</Empty> : (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>Started</th><th>Landed on</th><th>Source</th><th>Device</th><th>Pages</th><th>Time</th><th>Key actions</th><th>Enquiry</th></tr></thead>
            <tbody>
              {rows.map((s) => {
                const DevIcon = DEVICE_ICON[s.device as keyof typeof DEVICE_ICON] ?? Monitor;
                return (
                  <tr key={s.session_id} onClick={() => setOpen(s.session_id)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setOpen(s.session_id)}>
                    <td><b>{fmtDate(s.started_at)}</b>{s.visit_number > 1 && <small>Returning · {s.visit_number} visits</small>}</td>
                    <td><code>{s.landing}</code></td>
                    <td>{s.source}</td>
                    <td><span className="ad-inline"><DevIcon size={14} /> {s.browser}</span></td>
                    <td>{s.page_views}</td>
                    <td>{fmtDur(s.duration)}</td>
                    <td><span className="ad-flags">{s.flags.map((fl) => { const ui = FLAG_UI[fl]; if (!ui) return null; const I = ui.icon; return <span key={fl} title={ui.label} className={`f-${fl}`}><I size={13} /></span>; })}</span></td>
                    <td>{s.lead ? <StatusChip status={s.lead.status} /> : <span className="ad-muted">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {total > PAGE && (
        <div className="ad-pager">
          <button type="button" className="ad-btn" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE))}>Previous</button>
          <span>{offset + 1}–{Math.min(total, offset + PAGE)} of {total}</span>
          <button type="button" className="ad-btn" disabled={offset + PAGE >= total} onClick={() => setOffset(offset + PAGE)}>Next</button>
        </div>
      )}

      <Drawer open={open !== null} onClose={() => setOpen(null)} title={<><small className="ad-ref">Anonymous visitor</small><h2>Session journey</h2></>}>
        {!detail || detail.session.session_id !== open ? <div className="ad-loading"><Spinner /></div> : (
          <div className="ad-stack">
            <div className="ad-mini-split">
              <div><small>Started</small><b>{fmtDate(detail.session.started_at)}</b></div>
              <div><small>Time on site</small><b>{fmtDur(detail.session.duration)}</b></div>
              <div><small>Came from</small><b>{detail.session.utm.source ?? detail.session.referrer ?? "Direct"}</b></div>
              <div><small>Device</small><b>{detail.session.device} · {detail.session.browser} · {detail.session.os}</b></div>
            </div>
            {detail.session.utm.campaign && <p className="ad-muted">Campaign: {detail.session.utm.campaign}{detail.session.utm.medium ? ` (${detail.session.utm.medium})` : ""}</p>}
            {detail.session.lead && (
              <button type="button" className="ad-lead-link" onClick={() => { setOpen(null); openLead(detail.session.lead!.id); }}>
                This visit ended in an enquiry from <b>{detail.session.lead.name}</b> <StatusChip status={detail.session.lead.status} /> <ArrowRight size={15} />
              </button>
            )}
            <Timeline events={detail.events} />
            {detail.visits.length > 1 && (
              <>
                <h4>Other visits from this browser</h4>
                <ul className="ad-visits">
                  {detail.visits.filter((v) => v.session_id !== detail.session.session_id).map((v) => (
                    <li key={v.session_id}><button type="button" onClick={() => setOpen(v.session_id)}>{fmtDate(v.started_at)} · {v.page_views} pages{v.converted ? " · sent an enquiry" : ""}</button></li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
