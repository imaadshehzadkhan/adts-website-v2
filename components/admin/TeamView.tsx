"use client";

import { useState } from "react";
import { AlertCircle, Check, KeyRound, UserPlus } from "lucide-react";
import { adminPost, type TeamMember, type User } from "@/lib/adminApi";
import { Card, ago } from "./ui";

export default function TeamView({ me, team, setTeam }: { me: User; team: TeamMember[]; setTeam: (t: TeamMember[]) => void }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "member" });
  const [pw, setPw] = useState({ current: "", next: "" });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const isAdmin = me.role === "admin";

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true); setMsg(null);
    try { await fn(); setMsg({ ok: true, text: ok }); } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy(false);
  };

  return (
    <div className="ad-stack">
      {msg && <p className={msg.ok ? "ad-success" : "ad-error"}>{msg.ok ? <Check size={16} /> : <AlertCircle size={16} />} {msg.text}</p>}
      <Card title="Team" sub="People who can sign in to this dashboard and be assigned leads">
        <div className="ad-table-wrap">
          <table className="ad-table static">
            <thead><tr><th>Name</th><th>Role</th><th>Open leads</th><th>Last sign-in</th>{isAdmin && <th />}</tr></thead>
            <tbody>
              {team.map((u) => (
                <tr key={u.id} className={u.active ? "" : "is-off"}>
                  <td><b>{u.name}{u.id === me.id ? " (you)" : ""}</b><small>{u.email}</small></td>
                  <td>{u.role === "admin" ? "Administrator" : "Team member"}</td>
                  <td>{u.open_leads}</td>
                  <td>{u.last_login_at ? ago(u.last_login_at) : "Never"}</td>
                  {isAdmin && (
                    <td>{u.id !== me.id && (
                      <button type="button" className="ad-btn" disabled={busy} onClick={() => run(async () => setTeam((await adminPost<{ users: TeamMember[] }>("users.php", { action: "update", id: u.id, active: !u.active })).users), u.active ? `${u.name} can no longer sign in.` : `${u.name} can sign in again.`)}>
                        {u.active ? "Deactivate" : "Reactivate"}
                      </button>
                    )}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="ad-grid-2">
        {isAdmin && (
          <Card title="Add a team member">
            <form className="ad-form" onSubmit={(e) => { e.preventDefault(); run(async () => { setTeam((await adminPost<{ users: TeamMember[] }>("users.php", { action: "create", ...form })).users); setForm({ name: "", email: "", password: "", role: "member" }); }, "Team member added. Share their password with them securely."); }}>
              <div className="ad-row">
                <label className="ad-field"><span>Name</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
                <label className="ad-field"><span>Email</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
              </div>
              <div className="ad-row">
                <label className="ad-field"><span>Temporary password <em>10+ characters</em></span><input type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={10} /></label>
                <label className="ad-field"><span>Role</span><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="member">Team member</option><option value="admin">Administrator</option></select></label>
              </div>
              <button type="submit" className="ad-btn primary" disabled={busy}><UserPlus size={15} /> Add member</button>
            </form>
          </Card>
        )}
        <Card title="Change your password">
          <form className="ad-form" onSubmit={(e) => { e.preventDefault(); run(async () => { await adminPost("password.php", { current: pw.current, new: pw.next }); setPw({ current: "", next: "" }); }, "Password changed."); }}>
            <label className="ad-field"><span>Current password</span><input type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required /></label>
            <label className="ad-field"><span>New password <em>10+ characters</em></span><input type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required minLength={10} /></label>
            <button type="submit" className="ad-btn primary" disabled={busy}><KeyRound size={15} /> Update password</button>
          </form>
        </Card>
      </div>
    </div>
  );
}
