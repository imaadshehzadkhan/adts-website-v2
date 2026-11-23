"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CalendarClock, Download, Mail, MessageCircle, Phone, Search, ShieldOff, UserRound } from "lucide-react";
import { adminGet, adminPost, exportUrl, type Lead, type LeadDetail, type TeamMember } from "@/lib/adminApi";
import { Drawer, Empty, SOURCE_LABEL, STATUSES, Spinner, StatusChip, Timeline, ago, fmtDate } from "./ui";

type Filters = { status: string; assigned: string; source: string; follow: string; q: string };
const PAGE = 50;

function LeadDrawer({ id, team, onClose, onChanged }: { id: number | null; team: TeamMember[]; onClose: () => void; onChanged: () => void }) {
  const [title, setTitle] = useState<React.ReactNode>(<h2>Enquiry</h2>);
  return (
    <Drawer open={id !== null} onClose={onClose} wide title={title}>
      {id !== null && <LeadBody key={id} id={id} team={team} onChanged={onChanged} setTitle={setTitle} />}
    </Drawer>
  );
}

/* keyed by lead id, so its state starts fresh for every enquiry */
function LeadBody({ id, team, onChanged, setTitle }: { id: number; team: TeamMember[]; onChanged: () => void; setTitle: (t: React.ReactNode) => void }) {
  const [d, setD] = useState<LeadDetail | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    adminGet<LeadDetail & { ok: true }>("lead.php", { id })
      .then((r) => { setD(r); setTitle(<><small className="ad-ref">{r.lead.ref} · {SOURCE_LABEL[r.lead.source] ?? r.lead.source}</small><h2>{r.lead.name}</h2></>); })
      .catch((e) => setError(e.message));
  }, [id, setTitle]);

  const save = async (patch: Record<string, unknown>) => {
    if (!d) return;
    setSaving(true); setError("");
    try {
      const r = await adminPost<LeadDetail & { ok: true }>("lead.php", { id: d.lead.id, ...patch });
      setD(r);
      if ("note" in patch) setNote("");
      onChanged();
    } catch (e) { setError((e as Error).message); }
    setSaving(false);
  };

  const l = d?.lead;
  const wa = l?.phone ? `https://wa.me/${l.phone.replace(/[^\d]/g, "").replace(/^(\d{10})$/, "91$1")}?text=${encodeURIComponent(`Hi ${l.name.split(" ")[0]}, this is ADTS Technologies about your enquiry ${l.ref}.`)}` : "";

  return (
    <>
      {error && <p className="ad-error"><AlertCircle size={16} /> {error}</p>}
      {!d ? <div className="ad-loading"><Spinner /></div> : l && (
        <div className="ad-lead">
          <div className="ad-lead-main">
            <div className="ad-contact">
              {l.organisation && <p><UserRound size={15} /> {l.organisation}{l.audience ? ` · ${l.audience}` : ""}</p>}
              {l.email && <p><Mail size={15} /> <a href={`mailto:${l.email}?subject=${encodeURIComponent(`Your enquiry ${l.ref} — ADTS Technologies`)}`}>{l.email}</a></p>}
              {l.phone && <p><Phone size={15} /> <a href={`tel:${l.phone}`}>{l.phone}</a></p>}
              <div className="ad-quick">
                {l.email && <a className="ad-btn" href={`mailto:${l.email}?subject=${encodeURIComponent(`Your enquiry ${l.ref} — ADTS Technologies`)}`}><Mail size={15} /> Email</a>}
                {wa && <a className="ad-btn wa" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> WhatsApp</a>}
                {l.phone && <a className="ad-btn" href={`tel:${l.phone}`}><Phone size={15} /> Call</a>}
              </div>
            </div>

            {l.services.length > 0 && <div className="ad-tags">{l.services.map((s) => <span key={s}>{s}</span>)}</div>}
            <div className="ad-message"><small>Message · received {fmtDate(l.created_at)}</small><p>{l.message}</p></div>
            {l.spam_score > 0 && <p className="ad-note"><ShieldOff size={14} /> Spam score {l.spam_score} — check before replying.</p>}

            <h4>Visitor journey</h4>
            {d.journey ? (
              <>
                <p className="ad-muted">
                  {d.journey.visits} visit{d.journey.visits === 1 ? "" : "s"} · first seen {fmtDate(d.journey.first_seen)} · came from <b>{d.journey.source}</b> · {d.journey.device}, {d.journey.browser} on {d.journey.os}
                </p>
                <Timeline events={d.journey.events} />
              </>
            ) : (
              <Empty>No journey for this enquiry — the visitor didn&rsquo;t allow anonymous analytics, so we only have what they chose to send.</Empty>
            )}
          </div>

          <aside className="ad-lead-side">
            <label className="ad-field">
              <span>Status</span>
              <select value={l.status} disabled={saving} onChange={(e) => save({ status: e.target.value })}>
                {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </label>
            <label className="ad-field">
              <span>Assigned to</span>
              <select value={l.assigned_to ?? ""} disabled={saving} onChange={(e) => save({ assigned_to: e.target.value ? Number(e.target.value) : null })}>
                <option value="">Unassigned</option>
                {team.filter((t) => t.active || t.id === l.assigned_to).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
            <label className="ad-field">
              <span>Follow up on</span>
              <input type="date" value={l.follow_up_at ?? ""} disabled={saving} onChange={(e) => save({ follow_up_at: e.target.value || null })} />
            </label>
            <form className="ad-field" onSubmit={(e) => { e.preventDefault(); if (note.trim()) save({ note }); }}>
              <span>Add a note</span>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Called, sent proposal, next steps…" />
              <button type="submit" className="ad-btn primary" disabled={saving || !note.trim()}>Save note</button>
            </form>
            <h4>Activity</h4>
            <ul className="ad-activity">
              {d.activity.map((a, i) => (
                <li key={i} className={`a-${a.kind}`}>
                  <p>{a.body}</p>
                  <small>{a.by ?? "Website"} · {fmtDate(a.at)}</small>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </>
  );
}

export default function LeadsView({ initial, team }: { initial: Record<string, string>; team: TeamMember[] }) {
  const [f, setF] = useState<Filters>({ status: initial.status ?? "", assigned: initial.assigned ?? "", source: "", follow: initial.follow ?? "", q: "" });
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Lead[] | null>(null);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [offset, setOffset] = useState(0);
  const [open, setOpen] = useState<number | null>(initial.id ? Number(initial.id) : null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    adminGet<{ ok: true; total: number; leads: Lead[]; status_counts: Record<string, number> }>("leads.php", { ...f, limit: PAGE, offset, sort: f.follow ? "follow" : undefined })
      .then((r) => { setRows(r.leads); setTotal(r.total); setCounts(r.status_counts); setError(""); })
      .catch((e) => setError(e.message));
  }, [f, offset]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const t = setTimeout(() => { setOffset(0); setF((x) => ({ ...x, q })); }, 300); return () => clearTimeout(t); }, [q]);

  const set = (k: keyof Filters, v: string) => { setOffset(0); setF((x) => ({ ...x, [k]: v })); };
  const open_ = Object.entries(counts).filter(([k]) => ["new", "contacted", "qualified", "proposal"].includes(k)).reduce((a, [, v]) => a + Number(v), 0);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="ad-stack">
      <div className="ad-tabs" role="tablist">
        {[{ key: "", label: "All", n: Object.entries(counts).filter(([k]) => k !== "spam").reduce((a, [, v]) => a + Number(v), 0) }, { key: "open", label: "Open", n: open_ },
          ...STATUSES.map((s) => ({ key: s.key, label: s.label, n: Number(counts[s.key] ?? 0) }))].map((t) => (
          <button key={t.key || "all"} type="button" role="tab" aria-selected={f.status === t.key} className={f.status === t.key ? "on" : ""} onClick={() => set("status", t.key)}>
            {t.label} <span>{t.n}</span>
          </button>
        ))}
      </div>

      <div className="ad-filters">
        <label className="ad-search"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, phone, organisation, message" /></label>
        <select value={f.assigned} onChange={(e) => set("assigned", e.target.value)} aria-label="Assigned to">
          <option value="">Anyone</option><option value="me">Assigned to me</option><option value="none">Unassigned</option>
          {team.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select value={f.source} onChange={(e) => set("source", e.target.value)} aria-label="Source">
          <option value="">All sources</option>
          {Object.entries(SOURCE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <label className="ad-check"><input type="checkbox" checked={f.follow === "due"} onChange={(e) => set("follow", e.target.checked ? "due" : "")} /> Follow-ups due</label>
        <a className="ad-btn" href={exportUrl({ status: f.status, assigned: f.assigned, source: f.source, follow: f.follow, q: f.q })}><Download size={15} /> Export CSV</a>
      </div>

      {error && <p className="ad-error"><AlertCircle size={16} /> {error}</p>}
      {!rows ? <div className="ad-loading"><Spinner /></div> : !rows.length ? <Empty>No enquiries match these filters.</Empty> : (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>Enquiry</th><th>Interested in</th><th>Source</th><th>Status</th><th>Assigned</th><th>Follow-up</th><th>Received</th></tr></thead>
            <tbody>
              {rows.map((l) => (
                <tr key={l.id} onClick={() => setOpen(l.id)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setOpen(l.id)} className={l.status === "new" ? "is-new" : ""}>
                  <td><b>{l.name}</b><small>{l.organisation ?? l.email ?? l.phone}</small></td>
                  <td>{l.services.length ? l.services.join(", ") : <span className="ad-muted">—</span>}</td>
                  <td>{SOURCE_LABEL[l.source] ?? l.source}{l.has_journey && <small>Journey available</small>}</td>
                  <td><StatusChip status={l.status} /></td>
                  <td>{l.assigned_name ?? <span className="ad-muted">—</span>}</td>
                  <td>{l.follow_up_at ? <span className={l.follow_up_at <= today && ["new", "contacted", "qualified", "proposal"].includes(l.status) ? "ad-due" : ""}><CalendarClock size={13} /> {fmtDate(l.follow_up_at + "T00:00:00", false)}</span> : <span className="ad-muted">—</span>}</td>
                  <td title={fmtDate(l.created_at)}>{ago(l.created_at)}</td>
                </tr>
              ))}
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

      <LeadDrawer id={open} team={team} onClose={() => setOpen(null)} onChanged={load} />
    </div>
  );
}
