"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, BarChart3, Bot, Inbox, LogOut, Route, Users } from "lucide-react";
import AdtsMark from "@/components/brand/AdtsMark";
import { AdminError, SIGNED_OUT_EVENT, adminGet, adminPost, setCsrf, type TeamMember, type User } from "@/lib/adminApi";
import AssistantView from "./AssistantView";
import LeadsView from "./LeadsView";
import OverviewView from "./OverviewView";
import SessionsView from "./SessionsView";
import TeamView from "./TeamView";
import { Spinner } from "./ui";

const VIEWS = [
  { key: "overview", label: "Overview", Icon: BarChart3 },
  { key: "leads", label: "Leads", Icon: Inbox },
  { key: "sessions", label: "Visitor journeys", Icon: Route },
  { key: "assistant", label: "Assistant", Icon: Bot },
  { key: "team", label: "Team", Icon: Users },
] as const;
type View = (typeof VIEWS)[number]["key"];

const RANGES = [{ days: 7, label: "7 days" }, { days: 30, label: "30 days" }, { days: 90, label: "90 days" }, { days: 365, label: "12 months" }];
/* view + filters live in the URL hash so links and reloads land in the same place */
function parseHash(): { view: View; params: Record<string, string> } {
  if (typeof window === "undefined") return { view: "overview", params: {} };
  const h = new URLSearchParams(window.location.hash.slice(1));
  const v = h.get("view") as View | null;
  h.delete("view");
  return { view: v && VIEWS.some((x) => x.key === v) ? v : "overview", params: Object.fromEntries(h.entries()) };
}

const localDay = (offsetDays = 0) => { const d = new Date(Date.now() - offsetDays * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

function Login({ onIn }: { onIn: (u: User, csrf: string) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const r = await adminPost<{ user: User; csrf: string }>("login.php", { email, password });
      onIn(r.user, r.csrf);
    } catch (err) { setError((err as AdminError).message); setBusy(false); }
  };
  return (
    <main className="ad-login">
      <motion.form className="ad-login-card" onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <span className="ad-login-mark"><AdtsMark size={34} animated /></span>
        <h1>ADTS Leads</h1>
        <p>Sign in to the team dashboard.</p>
        <label className="ad-field"><span>Email</span><input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>
        <label className="ad-field"><span>Password</span><input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <p className="ad-error" role="alert"><AlertCircle size={16} /> {error}</p>}
        <button type="submit" className="ad-btn primary big" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <Link href="/" className="ad-back">← Back to the website</Link>
      </motion.form>
    </main>
  );
}

export default function AdminApp() {
  const [me, setMe] = useState<User | null | undefined>(undefined);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [{ view, params }, setRoute] = useState(() => parseHash());
  const [days, setDays] = useState(30);
  const [navKey, setNavKey] = useState(0);
  const range = useMemo(() => ({ from: localDay(days - 1), to: localDay(0) }), [days]);


  const go = useCallback((v: string, p: Record<string, string> = {}) => {
    window.location.hash = new URLSearchParams({ view: v, ...p }).toString();
  }, []);

  useEffect(() => {
    const readHash = () => { setRoute(parseHash()); setNavKey((k) => k + 1); };
    window.addEventListener("hashchange", readHash);
    const out = () => setMe(null);
    window.addEventListener(SIGNED_OUT_EVENT, out);
    adminGet<{ user: User; csrf: string }>("me.php").then((r) => { setCsrf(r.csrf); setMe(r.user); }).catch(() => setMe(null));
    return () => { window.removeEventListener("hashchange", readHash); window.removeEventListener(SIGNED_OUT_EVENT, out); };
  }, []);

  useEffect(() => {
    if (me) adminGet<{ users: TeamMember[] }>("users.php").then((r) => setTeam(r.users)).catch(() => {});
  }, [me]);

  const signOut = async () => {
    try { await adminPost("logout.php", {}); } catch { /* already signed out */ }
    setCsrf(""); setMe(null);
  };

  if (me === undefined) return <main className="ad-login"><Spinner /></main>;
  if (me === null) return <Login onIn={(u, c) => { setCsrf(c); setMe(u); }} />;

  const current = VIEWS.find((v) => v.key === view)!;
  const usesRange = view === "overview" || view === "sessions" || view === "assistant";

  return (
    <div className="ad-app">
      <aside className="ad-side">
        <Link href="/" className="ad-brand" title="Open the website"><span><AdtsMark size={22} animated /></span><b>ADTS Leads</b></Link>
        <nav>
          {VIEWS.map(({ key, label, Icon }) => (
            <button key={key} type="button" className={view === key ? "on" : ""} onClick={() => go(key)} aria-current={view === key ? "page" : undefined} aria-label={label} title={label}>
              <Icon size={17} /> <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="ad-me">
          <span className="ad-avatar">{me.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}</span>
          <span className="ad-me-t"><b>{me.name}</b><small>{me.role === "admin" ? "Administrator" : "Team member"}</small></span>
          <button type="button" className="ad-icon-btn" onClick={signOut} aria-label="Sign out" title="Sign out"><LogOut size={17} /></button>
        </div>
      </aside>

      <main className="ad-main">
        <header className="ad-top">
          <h1>{current.label}</h1>
          {usesRange && (
            <div className="ad-range" role="group" aria-label="Date range">
              {RANGES.map((r) => <button key={r.days} type="button" className={days === r.days ? "on" : ""} onClick={() => setDays(r.days)}>{r.label}</button>)}
            </div>
          )}
        </header>
        <AnimatePresence mode="wait">
          <motion.div key={`${view}-${navKey}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {view === "overview" && <OverviewView range={range} go={go} />}
            {view === "leads" && <LeadsView initial={params} team={team} />}
            {view === "sessions" && <SessionsView range={range} initial={params} openLead={(id) => go("leads", { id: String(id) })} />}
            {view === "assistant" && <AssistantView range={range} me={me} />}
            {view === "team" && <TeamView me={me} team={team} setTeam={setTeam} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
