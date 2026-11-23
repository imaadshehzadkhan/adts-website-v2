"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, ArrowDownRight, ArrowUpRight, CircleHelp, Info, Minus } from "lucide-react";
import { adminGet, type Overview } from "@/lib/adminApi";
import { Card, DayBars, Empty, RankBars, Spinner, SOURCE_LABEL, STATUSES, StatusChip, ago, fmtDur, fmtNum } from "./ui";

type Range = { from: string; to: string };

/* friendly names for the home page sections tracked as "seen" */
const SECTION_LABEL: Record<string, string> = {
  home: "Hero film & intro", clients: "Organizations that trust us", portfolio: "Our work",
  services: "Services planner", testimonials: "Testimonials", faq: "FAQ", contact: "Final call to action",
};

/* change vs the period before, as a small coloured arrow */
function Trend({ now, before, invert = false, unit = "" }: { now: number; before: number | undefined; invert?: boolean; unit?: string }) {
  if (before === undefined) return null;
  if (!before && !now) return <span className="ad-trend flat"><Minus size={12} /> no change</span>;
  if (!before) return <span className="ad-trend up"><ArrowUpRight size={12} /> new</span>;
  const diff = unit === "%" ? Math.round((now - before) * 10) / 10 : Math.round(((now - before) / before) * 100);
  if (diff === 0) return <span className="ad-trend flat"><Minus size={12} /> same as before</span>;
  const good = invert ? diff < 0 : diff > 0;
  return (
    <span className={`ad-trend ${good ? "up" : "down"}`}>
      {diff > 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
      {Math.abs(diff)}{unit === "%" ? " pts" : "%"} vs previous period
    </span>
  );
}

function Kpi({ label, value, sub, help, tone, onClick, trend }: { label: string; value: string; sub?: string; help: string; tone?: string; onClick?: () => void; trend?: React.ReactNode }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag className={`ad-kpi${tone ? ` k-${tone}` : ""}`} onClick={onClick} type={onClick ? "button" : undefined}>
      <small>{label} <span className="ad-help" title={help} aria-label={help}><CircleHelp size={12} /></span></small>
      <b>{value}</b>
      {trend}
      {sub && <span>{sub}</span>}
    </Tag>
  );
}

export default function OverviewView({ range, go }: { range: Range; go: (view: string, params?: Record<string, string>) => void }) {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    const load = () => adminGet<Overview & { ok: true }>("overview.php", range).then((d) => { if (live) { setData(d); setError(""); } }).catch((e) => live && setError(e.message));
    load();
    // keep "live now" and the newest enquiries fresh while the dashboard is open
    const t = setInterval(load, 60_000);
    return () => { live = false; clearInterval(t); };
  }, [range]);

  if (error) return <p className="ad-error"><AlertCircle size={16} /> {error}</p>;
  if (!data) return <div className="ad-loading"><Spinner /></div>;
  const k = data.kpis;
  const p = data.previous ?? {};
  const e = data.engagement;
  const funnelMax = Math.max(1, data.funnel[0]?.count ?? 1);
  const hourMax = Math.max(1, ...data.hours);
  const busiest = data.hours.indexOf(Math.max(...data.hours));
  const depthMax = Math.max(1, data.depth_reach[0]?.pages ?? 1);
  const contactMax = Math.max(1, ...data.contact_methods.map((m) => m.count));
  const days = Math.round((new Date(data.range.to).getTime() - new Date(data.range.from).getTime()) / 86400000) + 1;

  return (
    <div className="ad-stack">
      {/* the whole period in one sentence */}
      <motion.section className="ad-hero" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div>
          <p className="ad-hero-k">In the last {days} days</p>
          <h2>
            <b>{fmtNum(k.visitors)}</b> {k.visitors === 1 ? "person" : "people"} visited the website {fmtNum(k.sessions)} time{k.sessions === 1 ? "" : "s"},{" "}
            <b>{fmtNum(k.leads)}</b> sent an enquiry and <b>{fmtNum(k.whatsapp_clicks + e.phone_clicks + e.email_clicks)}</b> tried to reach you by WhatsApp, phone or email.
          </h2>
          <p className="ad-hero-sub">
            {k.new_leads ? <>You have <b>{k.new_leads}</b> new enquir{k.new_leads === 1 ? "y" : "ies"} waiting{k.follow_ups_due ? <> and <b>{k.follow_ups_due}</b> follow-up{k.follow_ups_due === 1 ? "" : "s"} due</> : null}.</> : "No new enquiries are waiting — nice work."}
            {data.hours.some(Boolean) && <> Visitors come most around <b>{busiest % 12 || 12} {busiest < 12 ? "am" : "pm"}</b>.</>}
          </p>
        </div>
        <span className={`ad-live${data.live ? " on" : ""}`}><i /> {data.live ? `${data.live} on the site now` : "Nobody on the site right now"}</span>
      </motion.section>

      <div className="ad-kpis">
        <Kpi label="New leads to handle" value={fmtNum(k.new_leads)} tone={k.new_leads ? "hi" : undefined} onClick={() => go("leads", { status: "new" })} sub="Click to open them" help="Enquiries nobody has replied to yet. Open one and change its status once you have contacted them." />
        <Kpi label="Follow-ups due" value={fmtNum(k.follow_ups_due)} tone={k.follow_ups_due ? "warn" : undefined} onClick={() => go("leads", { follow: "due" })} sub="Due today or overdue" help="Leads where you set a follow-up date that is today or already passed." />
        <Kpi label="Enquiries received" value={fmtNum(k.leads)} trend={<Trend now={k.leads} before={p.leads} />} sub={`${fmtNum(k.spam)} blocked as spam`} help="Every enquiry sent through the website forms in this period (spam excluded)." />
        <Kpi label="Conversion rate" value={`${k.conversion_rate}%`} trend={<Trend now={k.conversion_rate} before={p.conversion_rate} unit="%" />} sub={`${fmtNum(k.leads_tracked)} of ${fmtNum(k.sessions)} visits sent an enquiry`} help="Out of every 100 visits, how many ended with an enquiry. Higher is better." />
        <Kpi label="Visits" value={fmtNum(k.sessions)} trend={<Trend now={k.sessions} before={p.sessions} />} sub={`${fmtNum(k.visitors)} different people · ${fmtNum(k.page_views)} pages viewed`} help="A visit starts when someone opens the site and ends after 30 minutes without activity." />
        <Kpi label="Time on a page" value={e.measured_pages ? fmtDur(e.avg_seconds) : "—"} sub={e.measured_pages ? `They scroll ${e.avg_depth}% of a page on average` : "Measured from now on"} help="How long a page stays open in front of the visitor on average, and how far down they scroll." />
        <Kpi label="Left after one page" value={k.sessions ? `${e.bounce_rate}%` : "—"} tone={e.bounce_rate > 70 ? "warn" : undefined} sub="Saw one page and clicked nothing" help="Bounce rate: visits that saw a single page and didn't click anything. Lower is better." />
        <Kpi label="Forms left unfinished" value={fmtNum(k.forms_abandoned)} tone={k.forms_abandoned ? "warn" : undefined} onClick={() => go("sessions", { stage: "abandoned" })} sub="Started typing, never sent" help="People who started filling in a form and left without sending it. Click to see their journeys." />
      </div>

      <p className="ad-note"><Info size={14} /> Visitor numbers only include people who allowed anonymous analytics. Enquiries are always counted. Hover the <CircleHelp size={12} /> icons for what each number means.</p>

      <div className="ad-grid-2">
        <Card title="Visits per day"><DayBars data={data.series} label="Visits" valueKey="sessions" /></Card>
        <Card title="Enquiries per day"><DayBars data={data.series} label="Enquiries" valueKey="leads" /></Card>
      </div>

      <div className="ad-grid-2">
        <Card title="Latest enquiries" sub="Newest first — click one to open it" action={<button type="button" className="ad-link" onClick={() => go("leads")}>All leads →</button>}>
          {data.recent_leads.length ? (
            <ul className="ad-recent">
              {data.recent_leads.map((l) => (
                <li key={l.id}>
                  <button type="button" onClick={() => go("leads", { id: String(l.id) })}>
                    <span className="ad-recent-av">{l.name.trim().slice(0, 1).toUpperCase()}</span>
                    <span className="ad-recent-t">
                      <b>{l.name}{l.organisation ? <em> · {l.organisation}</em> : null}</b>
                      <small>{l.services || "General enquiry"} · {SOURCE_LABEL[l.source] ?? l.source} · {ago(l.created_at.replace(" ", "T") + "Z")}</small>
                    </span>
                    <StatusChip status={l.status} />
                  </button>
                </li>
              ))}
            </ul>
          ) : <Empty>No enquiries yet.</Empty>}
        </Card>
        <Card title="Lead pipeline" sub="Where every enquiry stands">
          <ul className="ad-pipe">
            {STATUSES.map((s) => (
              <li key={s.key}>
                <button type="button" onClick={() => go("leads", { status: s.key })}>
                  <span className={`ad-status s-${s.key}`}><i />{s.label}</span>
                  <b>{fmtNum(data.pipeline[s.key] ?? 0)}</b>
                </button>
              </li>
            ))}
          </ul>
          <div className="ad-mini-split">
            {Object.entries(SOURCE_LABEL).map(([key, label]) => (
              <div key={key}><small>{label}</small><b>{fmtNum(data.lead_sources[key] ?? 0)}</b></div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Forms — step by step" sub="For each form: how many visits opened it, started typing, hit an error, gave up, or sent it">
        <div className="ad-table-wrap">
          <table className="ad-forms">
            <thead><tr><th>Form</th><th>Opened</th><th>Started</th><th>Errors</th><th>Gave up</th><th>Sent</th><th>Completion</th></tr></thead>
            <tbody>
              {data.forms.map((f) => (
                <tr key={f.key}>
                  <td><b>{f.label}</b>{f.abandon_seconds ? <small>gave up after ~{fmtDur(f.abandon_seconds)}</small> : null}</td>
                  <td>{fmtNum(f.opened)}</td>
                  <td>{fmtNum(f.started)}</td>
                  <td className={f.errors ? "warn" : ""}>{fmtNum(f.errors)}</td>
                  <td className={f.abandoned ? "warn" : ""}>{fmtNum(f.abandoned)}</td>
                  <td className="ok">{f.submitted === null ? "opens WhatsApp" : fmtNum(f.submitted)}</td>
                  <td>
                    {f.completion === null ? "—" : (
                      <span className="ad-pct"><span style={{ width: `${f.completion}%` }} /><em>{f.completion}%</em></span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="ad-grid-2">
        <Card title="Conversion funnel" sub="How many visits reached each step">
          <ol className="ad-funnel">
            {data.funnel.map((f, i) => {
              const prev = i ? data.funnel[i - 1].count : 0;
              return (
                <li key={f.step}>
                  <div className="ad-funnel-top"><span>{f.step}</span><b>{fmtNum(f.count)}</b></div>
                  <div className="ad-funnel-bar"><span style={{ width: `${(f.count / funnelMax) * 100}%` }} /></div>
                  {i > 0 && <small>{prev ? Math.round((f.count / prev) * 100) : 0}% of the step before</small>}
                </li>
              );
            })}
          </ol>
        </Card>
        <Card title="How people try to reach you" sub="Enquiries sent, and taps on each contact button">
          <ul className="ad-bars-h">
            {data.contact_methods.map((m) => (
              <li key={m.method}>
                <span>{m.method}</span>
                <span className="ad-bar-h"><motion.i initial={{ width: 0 }} animate={{ width: `${(m.count / contactMax) * 100}%` }} transition={{ duration: 0.8 }} /></span>
                <b>{fmtNum(m.count)}</b>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="ad-grid-3">
        <Card title="How far people scroll" sub="Pages scrolled to at least…">
          {data.depth_reach.some((d) => d.pages) ? (
            <ul className="ad-bars-h">
              {data.depth_reach.map((d) => (
                <li key={d.depth}>
                  <span>{d.depth === 100 ? "The very end" : `${d.depth}%`}</span>
                  <span className="ad-bar-h"><motion.i initial={{ width: 0 }} animate={{ width: `${(d.pages / depthMax) * 100}%` }} transition={{ duration: 0.8 }} /></span>
                  <b>{fmtNum(d.pages)}</b>
                </li>
              ))}
            </ul>
          ) : <Empty>Scroll tracking starts with the next visits.</Empty>}
        </Card>
        <Card title="Home page sections seen" sub="Visits that actually saw each part">
          <RankBars rows={data.sections_seen.map((s) => ({ label: SECTION_LABEL[s.name] ?? s.name, value: s.sessions }))} empty="Section tracking starts with the next visits." />
        </Card>
        <Card title="When visitors come" sub="Visits by hour of the day">
          {data.hours.some(Boolean) ? (
            <div className="ad-hours" role="img" aria-label={`Busiest around ${busiest}:00`}>
              {data.hours.map((h, i) => (
                <span key={i} title={`${i}:00 – ${h} visit${h === 1 ? "" : "s"}`} className={i === busiest ? "top" : ""}>
                  <motion.i initial={{ height: 0 }} animate={{ height: `${Math.max(4, (h / hourMax) * 100)}%` }} transition={{ duration: 0.6, delay: i * 0.015 }} />
                </span>
              ))}
              <div className="ad-hours-axis"><em>12am</em><em>6am</em><em>12pm</em><em>6pm</em><em>11pm</em></div>
            </div>
          ) : <Empty>No visits yet.</Empty>}
        </Card>
      </div>

      <div className="ad-grid-3">
        <Card title="Top pages"><RankBars rows={data.top_pages.map((pg) => ({ label: pg.path, value: pg.views, sub: `${pg.sessions} visits` }))} empty="No page views yet." /></Card>
        <Card title="Pages people read" sub="Average time and scroll per page">
          {data.page_engagement.length ? (
            <ul className="ad-rank">
              {data.page_engagement.map((pg) => (
                <li key={pg.path}>
                  <div className="ad-rank-top"><span className="ad-rank-label">{pg.path}</span><b>{fmtDur(pg.seconds)}</b></div>
                  <div className="ad-rank-track"><span style={{ width: `${pg.depth}%` }} /></div>
                  <small>scrolled {pg.depth}% on average · {pg.leaves} reads</small>
                </li>
              ))}
            </ul>
          ) : <Empty>Reading time is measured from now on.</Empty>}
        </Card>
        <Card title="Buttons and links clicked">
          <RankBars rows={data.top_clicks.map((c) => ({ label: c.name, value: c.clicks, sub: CLICK_TYPE[c.type] ?? `${c.sessions} visits` }))} empty="No clicks yet." />
        </Card>
      </div>

      <div className="ad-grid-3">
        <Card title="Where visitors come from"><RankBars rows={data.sources.map((s) => ({ label: s.source, value: s.sessions, sub: `${s.leads} enquir${s.leads === 1 ? "y" : "ies"}` }))} empty="No visits yet." /></Card>
        <Card title="Services people picked"><RankBars rows={data.services.map((s) => ({ label: s.name, value: s.selections, sub: `${s.sessions} visits` }))} empty="No service selections yet." /></Card>
        <Card title="Devices & ADTS Assistant">
          <RankBars rows={data.devices.map((d) => ({ label: d.device[0].toUpperCase() + d.device.slice(1), value: d.sessions }))} empty="No visits yet." />
          <div className="ad-mini-split" style={{ marginTop: 14 }}>
            <div><small>Questions asked</small><b>{fmtNum(k.assistant_questions)}</b></div>
            <div><small>Answered</small><b>{k.assistant_questions ? `${k.assistant_answer_rate}%` : "—"}</b></div>
          </div>
          {k.assistant_questions > 0 && <button type="button" className="ad-link" onClick={() => go("assistant")}>See unanswered questions →</button>}
        </Card>
      </div>
    </div>
  );
}

const CLICK_TYPE: Record<string, string> = {
  consultation_click: "Consultation", whatsapp_click: "WhatsApp", phone_click: "Phone call", email_click: "Email", outbound_click: "External link",
};
