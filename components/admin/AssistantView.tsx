"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Plus, Search, Trash2 } from "lucide-react";
import { adminGet, adminPost, type QA, type User } from "@/lib/adminApi";
import { Card, Drawer, Empty, Spinner, ago, fmtNum } from "./ui";

type Data = { items: QA[]; unanswered: { query: string; times: number; last_at: string }[]; stats: { asked: number; answered: number }; services: { key: string; label: string }[] };
type TestResult = { answered: boolean; answer: string; matched_question?: string; score: number; recommendations: { label: string }[] };
const blank = (question = ""): Partial<QA> => ({ question, answer: "", keywords: "", alternatives: "", recommend: "", cta_label: "", cta_href: "", active: true, sort_order: 100 });

export default function AssistantView({ range, me }: { range: { from: string; to: string }; me: User }) {
  const [data, setData] = useState<Data | null>(null);
  const [edit, setEdit] = useState<Partial<QA> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [test, setTest] = useState("");
  const [result, setResult] = useState<TestResult | null>(null);
  const isAdmin = me.role === "admin";

  const load = useCallback(() => {
    adminGet<Data & { ok: true }>("assistant.php", range).then(setData).catch((e) => setError(e.message));
  }, [range]);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!edit) return;
    setSaving(true); setError("");
    try {
      const r = await adminPost<{ items: QA[] }>("assistant.php", { action: "save", ...edit });
      setData((d) => d && { ...d, items: r.items });
      setEdit(null);
    } catch (e) { setError((e as Error).message); }
    setSaving(false);
  };
  const remove = async (id: number) => {
    if (!window.confirm("Delete this question? The assistant will stop using it.")) return;
    const r = await adminPost<{ items: QA[] }>("assistant.php", { action: "delete", id });
    setData((d) => d && { ...d, items: r.items });
    setEdit(null);
  };
  const runTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!test.trim()) return;
    try { setResult((await adminPost<{ result: TestResult }>("assistant.php", { action: "test", q: test })).result); } catch (err) { setError((err as Error).message); }
  };

  if (!data) return error ? <p className="ad-error"><AlertCircle size={16} /> {error}</p> : <div className="ad-loading"><Spinner /></div>;
  const rate = data.stats.asked ? Math.round((data.stats.answered / data.stats.asked) * 100) : 0;
  const rec = (keys: string) => keys.split(",").filter(Boolean);

  return (
    <div className="ad-stack">
      {error && <p className="ad-error"><AlertCircle size={16} /> {error}</p>}
      <div className="ad-grid-2">
        <Card title="Try the assistant" sub="See which answer a question gets — and how confident the match is">
          <form className="ad-test" onSubmit={runTest}>
            <label className="ad-search"><Search size={15} /><input value={test} onChange={(e) => setTest(e.target.value)} placeholder="e.g. how much does a school website cost?" /></label>
            <button type="submit" className="ad-btn primary">Test</button>
          </form>
          {result && (
            <div className={`ad-test-result ${result.answered ? "ok" : "miss"}`}>
              <small>{result.answered ? `Matched “${result.matched_question}” · score ${result.score}` : `No confident match (best score ${result.score}) — visitor is offered the enquiry form`}</small>
              <p>{result.answer}</p>
              {result.recommendations.length > 0 && <small>Recommends: {result.recommendations.map((r) => r.label).join(", ")}</small>}
            </div>
          )}
        </Card>
        <Card title="Questions it couldn’t answer" sub={`${fmtNum(data.stats.asked)} question${data.stats.asked === 1 ? "" : "s"} in this period · ${rate}% answered from the FAQ`}>
          {data.unanswered.length ? (
            <ul className="ad-unanswered">
              {data.unanswered.map((u) => (
                <li key={u.query}>
                  <span><b>{u.query}</b><small>{u.times}× · last {ago(u.last_at)}</small></span>
                  {isAdmin && <button type="button" className="ad-btn" onClick={() => setEdit(blank(u.query))}><Plus size={14} /> Answer</button>}
                </li>
              ))}
            </ul>
          ) : <Empty>Nothing unanswered in this period. Questions are only logged for visitors who allowed analytics.</Empty>}
        </Card>
      </div>

      <Card title={`Knowledge base · ${data.items.length} questions`} sub="The assistant matches visitors’ questions against the question, alternative phrasings and keywords" action={isAdmin && <button type="button" className="ad-btn primary" onClick={() => setEdit(blank())}><Plus size={15} /> Add question</button>}>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>#</th><th>Question</th><th>Recommends</th><th>Times used</th><th>Status</th></tr></thead>
            <tbody>
              {data.items.map((q) => (
                <tr key={q.id} onClick={() => setEdit(q)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setEdit(q)}>
                  <td>{q.sort_order}</td>
                  <td><b>{q.question}</b><small>{q.alternatives.split("\n").filter(Boolean).length} alternative phrasings · {q.keywords.split(",").filter(Boolean).length} keywords</small></td>
                  <td>{rec(q.recommend).map((k) => data.services.find((s) => s.key === k)?.label ?? k).join(", ") || <span className="ad-muted">—</span>}</td>
                  <td>{fmtNum(q.hits)}</td>
                  <td>{q.active ? <span className="ad-status s-won"><i />Live</span> : <span className="ad-status s-lost"><i />Hidden</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Drawer open={edit !== null} onClose={() => setEdit(null)} title={<h2>{edit?.id ? "Edit question" : "New question"}</h2>}>
        {edit && (
          <form className="ad-form" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <fieldset disabled={!isAdmin || saving}>
              <label className="ad-field"><span>Question</span><input value={edit.question ?? ""} onChange={(e) => setEdit({ ...edit, question: e.target.value })} required /></label>
              <label className="ad-field"><span>Answer</span><textarea rows={5} value={edit.answer ?? ""} onChange={(e) => setEdit({ ...edit, answer: e.target.value })} required /></label>
              <label className="ad-field"><span>Other ways people ask it <em>one per line</em></span><textarea rows={5} value={edit.alternatives ?? ""} onChange={(e) => setEdit({ ...edit, alternatives: e.target.value })} /></label>
              <label className="ad-field"><span>Keywords <em>comma separated · start one with ! to make it decisive, e.g. !price</em></span><input value={edit.keywords ?? ""} onChange={(e) => setEdit({ ...edit, keywords: e.target.value })} /></label>
              <div className="ad-field"><span>Recommend these services</span>
                <div className="ad-checks">
                  {data.services.map((s) => {
                    const on = rec(edit.recommend ?? "").includes(s.key);
                    return <label key={s.key} className="ad-check"><input type="checkbox" checked={on} onChange={() => setEdit({ ...edit, recommend: (on ? rec(edit.recommend ?? "").filter((k) => k !== s.key) : [...rec(edit.recommend ?? ""), s.key]).join(",") })} /> {s.label}</label>;
                  })}
                </div>
              </div>
              <div className="ad-row">
                <label className="ad-field"><span>Button label</span><input value={edit.cta_label ?? ""} onChange={(e) => setEdit({ ...edit, cta_label: e.target.value })} placeholder="e.g. Request a demo" /></label>
                <label className="ad-field"><span>Button link</span><input value={edit.cta_href ?? ""} onChange={(e) => setEdit({ ...edit, cta_href: e.target.value })} placeholder="/contact/" /></label>
              </div>
              <div className="ad-row">
                <label className="ad-field"><span>Order</span><input type="number" value={edit.sort_order ?? 100} onChange={(e) => setEdit({ ...edit, sort_order: Number(e.target.value) })} /></label>
                <label className="ad-check big"><input type="checkbox" checked={edit.active ?? true} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} /> Live on the website</label>
              </div>
            </fieldset>
            {isAdmin ? (
              <div className="ad-form-actions">
                <button type="submit" className="ad-btn primary" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
                {edit.id && <button type="button" className="ad-btn danger" onClick={() => remove(edit.id!)}><Trash2 size={14} /> Delete</button>}
              </div>
            ) : <p className="ad-muted">Only administrators can edit the assistant.</p>}
          </form>
        )}
      </Drawer>
    </div>
  );
}
