// End-to-end API tests against a running dev server and the local dev database.
//   php -S localhost:8080 -t backend backend/dev-router.php
//   node backend/tests/api-journeys.mjs
// Resets the analytics/lead tables of the LOCAL dev database (admin users and the assistant are kept).

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";

const API = process.env.API ?? "http://localhost:8080/api";
const ORIGIN = "http://localhost:3001";
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const DB = process.env.DB ?? "adts_leads";
const creds = Object.fromEntries(readFileSync(new URL("../dev-admin.local.txt", import.meta.url), "utf8").split("\n").filter((l) => l.includes(": ")).map((l) => l.split(": ")));

const sql = (q) => execFileSync("mysql", ["-uroot", "-N", "-B", DB, "-e", q], { encoding: "utf8" }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let passed = 0;
const failures = [];
function check(name, cond, detail = "") {
  if (cond) { passed++; console.log(`  ✓ ${name}`); }
  else { failures.push(name); console.log(`  ✗ ${name} ${detail}`); }
}

let cookie = "";
async function call(path, { method = "GET", body, json = false, origin = ORIGIN, ua = UA, csrf, raw = false } = {}) {
  const headers = { "User-Agent": ua, Origin: origin };
  if (body !== undefined) headers["Content-Type"] = json ? "application/json" : "text/plain";
  if (csrf) headers["X-CSRF-Token"] = csrf;
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const set = res.headers.get("set-cookie");
  if (set) { const c = set.split(";")[0]; cookie = c.endsWith("=") || /=deleted/.test(c) ? "" : c; }
  const text = await res.text();
  if (raw) return { status: res.status, text, headers: res.headers };
  let data = null;
  try { data = JSON.parse(text); } catch { data = { text }; }
  return { status: res.status, data };
}

console.log("Resetting local test tables…");
sql("TRUNCATE sessions; TRUNCATE events; TRUNCATE leads; TRUNCATE lead_activity; TRUNCATE assistant_logs; TRUNCATE rate_limits; TRUNCATE login_attempts; UPDATE assistant_qa SET hits = 0;");

/* ───────── Analytics ───────── */
console.log("\nAnalytics & consent");
const sid = randomUUID(), vid = randomUUID();
const now = Date.now();
const ev = (t, n, p, m, ago = 0) => ({ t, n, p, m, ts: now - ago });

let r = await call("/track.php", { method: "POST", body: { consent: false, sid, vid, events: [ev("page_view", "Home", "/")], ctx: { now } } });
check("no consent → nothing stored", r.data.stored === 0 && sql(`SELECT COUNT(*) FROM sessions`) === "0");

r = await call("/track.php", { method: "POST", ua: "Googlebot/2.1 (+http://www.google.com/bot.html)", body: { consent: true, sid, vid, events: [ev("page_view", "Home", "/")], ctx: { now } } });
check("bots are ignored", r.data.stored === 0 && sql(`SELECT COUNT(*) FROM sessions`) === "0");

r = await call("/track.php", { method: "POST", body: { consent: true, sid: "not-a-uuid", vid, events: [ev("page_view", "Home", "/")] } });
check("invalid session id rejected", r.status === 400);

r = await call("/track.php", {
  method: "POST",
  body: {
    consent: true, sid, vid,
    ctx: { now, ref: "https://www.google.com/search?q=adts", landing: "/?utm_source=instagram&secret=1", utm_source: "instagram", w: 1440 },
    events: [
      ev("page_view", "Home", "/?email=leak@example.com", {}, 60000),
      ev("click", "Explore our services", "/", { href: "/services/?ref=x" }, 50000),
      ev("service_select", "School Website", "/services/", { service: "School Website", audience: "School" }, 40000),
      ev("consultation_click", "Book a consultation", "/", { href: "/contact/" }, 30000),
      ev("page_view", "Contact", "/contact/", {}, 20000),
      ev("form_open", "Enquiry form", "/contact/", { form: "contact_form", email: "leak@example.com", name: "Leaky" }, 15000),
      ev("form_start", "Enquiry form", "/contact/", { form: "contact_form", fields: 2 }, 10000),
      ev("not_a_type", "x", "/", {}),
    ],
  },
});
check("consented events stored (unknown types dropped)", r.data.stored === 7, JSON.stringify(r.data));
check("session row created with source + device", sql(`SELECT CONCAT(utm_source,'|',device,'|',page_views,'|',landing_page) FROM sessions WHERE session_id='${sid}'`) === "instagram|desktop|2|/");
check("query strings never stored", sql(`SELECT COUNT(*) FROM events WHERE path LIKE '%?%' OR path LIKE '%@%'`) === "0");
check("non-whitelisted meta (typed values) dropped", sql(`SELECT COUNT(*) FROM events WHERE meta LIKE '%leak%' OR meta LIKE '%Leaky%'`) === "0");
check("internal link href kept without query", sql(`SELECT meta FROM events WHERE type='click'`).includes('"href":"/services/"'));

/* ───────── Assistant ───────── */
console.log("\nAssistant");
r = await call("/assistant.php");
check("starter questions listed", r.data.suggestions?.length === 6);
r = await call("/assistant.php", { method: "POST", body: { q: "How does RFID attendance work?", consent: true, sid, source: "hero_prompt" } });
check("answers a known question", r.data.answered === true && r.data.qa_id === 4 && r.data.recommendations.some((x) => x.key === "erp"), JSON.stringify(r.data).slice(0, 200));
r = await call("/assistant.php", { method: "POST", body: { q: "Do you repair laptops?", consent: true, sid, source: "ask_adts" } });
check("falls back when it can't answer", r.data.answered === false && /enquiry/i.test(r.data.answer));
r = await call("/assistant.php", { method: "POST", body: { q: "I need an online store", services: ["E-commerce Store"], consent: false } });
check("recommends services from question + selections", r.data.recommendations.some((x) => x.key === "ecommerce"));
r = await call("/assistant.php", { method: "POST", body: { qa_id: 15, consent: false } });
check("suggested question answered by id", r.data.qa_id === 15 && r.data.answered);
check("question text logged only with consent", sql("SELECT COUNT(*) FROM assistant_logs") === "2" && sql("SELECT SUM(answered) FROM assistant_logs") === "1");

/* ───────── Enquiries ───────── */
console.log("\nEnquiries & bot protection");
let tok = (await call("/enquiry.php")).data.token;
check("form token issued", typeof tok === "string" && tok.split(".").length === 3);
const good = { name: "Asha Test", email: "asha.test@example.com", phone: "", organisation: "Test Public School", audience: "School", services: ["Website", "ERP / ADTENZ"], message: "We need a new website and RFID attendance.", consent: true, source: "contact_form", page: "/contact/" };

r = await call("/enquiry.php", { method: "POST", body: { ...good, token: tok } });
check("instant submission rejected (time trap)", r.status === 400 && r.data.code === "too_fast");
r = await call("/enquiry.php", { method: "POST", body: { ...good, token: tok.replace(/.$/, (c) => (c === "a" ? "b" : "a")) } });
check("tampered token rejected", r.status === 400 && r.data.code === "token");
r = await call("/enquiry.php", { method: "POST", origin: "https://evil.example", body: { ...good, token: tok } });
check("other origins rejected", r.status === 403);
await sleep(3200);
r = await call("/enquiry.php", { method: "POST", body: { ...good, token: tok, name: "", email: "nope", message: "", consent: false } });
check("validation errors per field", r.status === 422 && r.data.fields?.name && r.data.fields?.email && r.data.fields?.message && r.data.fields?.consent);
r = await call("/enquiry.php", { method: "POST", body: { ...good, token: tok, website: "http://spam.example" } });
check("honeypot looks successful but stores nothing", r.data.ok === true && sql("SELECT COUNT(*) FROM leads") === "0");
r = await call("/enquiry.php", { method: "POST", body: { ...good, token: tok, analytics: true, sid } });
check("valid enquiry stored", r.data.ok === true && /^ADTS-\d{5}$/.test(r.data.ref), JSON.stringify(r.data));
const leadId = Number(sql("SELECT MAX(id) FROM leads"));
check("lead linked to the consented journey", sql(`SELECT lead_id FROM sessions WHERE session_id='${sid}'`) === String(leadId));
r = await call("/enquiry.php", { method: "POST", body: { ...good, token: tok, name: "No Journey", email: "", phone: "+91 98765 43210", analytics: false, sid } });
check("phone-only enquiry without analytics is not linked", r.data.ok && sql("SELECT session_id IS NULL FROM leads ORDER BY id DESC LIMIT 1") === "1");
r = await call("/enquiry.php", { method: "POST", body: { ...good, token: tok, name: "Spammer", message: "Buy cheap SEO services and backlinks <a href=x>here</a> http://a http://b http://c" } });
check("spammy enquiry filed as spam", r.data.ok && sql("SELECT status FROM leads ORDER BY id DESC LIMIT 1") === "spam");

/* ───────── Dashboard ───────── */
console.log("\nDashboard API");
r = await call("/admin/me.php");
check("dashboard requires sign-in", r.status === 401);
r = await call("/admin/login.php", { method: "POST", json: true, body: { email: creds.email, password: "wrong-password" } });
check("wrong password rejected", r.status === 401);
r = await call("/admin/login.php", { method: "POST", json: true, origin: "https://evil.example", body: { email: creds.email, password: creds.password } });
check("sign-in from other origins rejected", r.status === 403);
r = await call("/admin/login.php", { method: "POST", json: true, body: { email: creds.email, password: creds.password } });
const csrf = r.data.csrf;
check("admin signs in", r.status === 200 && r.data.user?.role === "admin" && csrf && cookie.startsWith("adts_admin="));

r = await call("/admin/overview.php");
check("overview KPIs", r.data.kpis?.sessions === 1 && r.data.kpis.leads === 2 && r.data.kpis.spam === 1 && r.data.kpis.consultation_clicks === 1 && r.data.kpis.forms_started === 1, JSON.stringify(r.data.kpis));
check("funnel ends with the submitted enquiry", r.data.funnel?.at(-1)?.count === 1 && r.data.funnel[0].count === 1);
check("source and service breakdowns", r.data.sources?.[0]?.source === "instagram" && r.data.services?.[0]?.name === "School Website");

r = await call("/admin/leads.php?status=open");
check("leads list (spam hidden)", r.data.total === 2 && r.data.leads.every((l) => l.status !== "spam"));
r = await call("/admin/leads.php?q=Asha");
check("lead search", r.data.total === 1 && r.data.leads[0].has_journey === true);
r = await call(`/admin/lead.php?id=${leadId}`);
check("lead detail with full journey", r.data.lead?.name === "Asha Test" && r.data.journey?.events.some((e) => e.type === "consultation_click") && r.data.journey.events.at(-1).type === "form_submit");

r = await call("/admin/lead.php", { method: "POST", json: true, body: { id: leadId, status: "contacted" } });
check("updates need the CSRF token", r.status === 419);
const users = (await call("/admin/users.php")).data.users;
const member = users.find((u) => u.role === "member");
r = await call("/admin/lead.php", { method: "POST", json: true, csrf, body: { id: leadId, status: "contacted", assigned_to: member.id, follow_up_at: "2026-10-25", note: "Called — wants a demo next week." } });
check("status, assignment, follow-up and note saved", r.data.lead?.status === "contacted" && r.data.lead.assigned_to === member.id && r.data.lead.follow_up_at === "2026-10-25" && r.data.activity.length === 5, JSON.stringify(r.data).slice(0, 300));
r = await call("/admin/lead.php", { method: "POST", json: true, csrf, body: { id: leadId, status: "bogus" } });
check("unknown status rejected", r.status === 422);
r = await call("/admin/leads.php?assigned=" + member.id);
check("filter by assignee", r.data.total === 1);

r = await call("/admin/sessions.php?stage=form_start");
check("sessions list with funnel filter", r.data.total === 1 && r.data.sessions[0].lead?.id === leadId && r.data.sessions[0].flags.includes("consultation_click"));
r = await call(`/admin/session.php?id=${sid}`);
check("session timeline", r.data.events?.length === 8 && r.data.events[0].type === "page_view");

r = await call("/admin/export.php", { raw: true });
check("CSV export", r.status === 200 && r.text.includes("ADTS-") && r.text.includes("Asha Test") && r.headers.get("content-type").startsWith("text/csv"));

r = await call("/admin/assistant.php");
check("assistant knowledge base + unanswered questions", r.data.items?.length === 20 && r.data.unanswered?.[0]?.query === "Do you repair laptops?");
r = await call("/admin/assistant.php", { method: "POST", json: true, csrf, body: { action: "test", q: "price of a school website" } });
check("assistant test tool", r.data.result?.answered === true);

r = await call("/admin/users.php", { method: "POST", json: true, csrf, body: { action: "create", name: "Temp User", email: `temp-${Date.now()}@adts.test`, password: "short" } });
check("weak passwords rejected", r.status === 422);
const tempEmail = `temp-${Date.now()}@adts.test`;
r = await call("/admin/users.php", { method: "POST", json: true, csrf, body: { action: "create", name: "Temp User", email: tempEmail, password: "temporary-pass-123", role: "member" } });
const temp = r.data.users?.find((u) => u.email === tempEmail);
check("admin adds a team member", r.status === 200 && temp?.role === "member" && temp.active);
r = await call("/admin/users.php", { method: "POST", json: true, csrf, body: { action: "update", id: temp.id, active: false } });
check("admin deactivates a team member", r.data.users?.find((u) => u.id === temp.id)?.active === false);
r = await call("/admin/lead.php", { method: "POST", json: true, csrf, body: { id: leadId, assigned_to: temp.id } });
check("inactive members can't be assigned", r.status === 422);
sql(`DELETE FROM admin_users WHERE email='${tempEmail}'`);

r = await call("/admin/assistant.php", { method: "POST", json: true, csrf, body: { action: "save", question: "Do you offer website hosting?", answer: "Test answer about hosting.", keywords: "hosting,host my website", alternatives: "where will my website be hosted\ncan you host my site", recommend: "website,bogus", cta_label: "Ask us", cta_href: "javascript:alert(1)", active: true, sort_order: 50 } });
check("unsafe assistant links rejected", r.status === 422);
r = await call("/admin/assistant.php", { method: "POST", json: true, csrf, body: { action: "save", question: "Do you offer website hosting?", answer: "Test answer about hosting.", keywords: "hosting,host my website", alternatives: "where will my website be hosted\ncan you host my site", recommend: "website,bogus", cta_label: "Ask us", cta_href: "/contact/", active: true, sort_order: 50 } });
const newQa = r.data.items?.find((q) => q.question === "Do you offer website hosting?");
check("admin adds an assistant answer (unknown service keys dropped)", newQa?.recommend === "website");
r = await call("/assistant.php", { method: "POST", body: { q: "can you host my site?" } });
check("new answer is used straight away", r.data.qa_id === newQa.id);
r = await call("/admin/assistant.php", { method: "POST", json: true, csrf, body: { action: "delete", id: newQa.id } });
check("admin deletes an assistant answer", r.data.items?.length === 20);

r = await call("/admin/logout.php", { method: "POST", json: true, csrf });
check("sign out", r.data.ok === true);
r = await call("/admin/me.php");
check("signed out session is gone", r.status === 401);

/* member permissions */
r = await call("/admin/login.php", { method: "POST", json: true, body: { email: creds["member email"], password: creds["member password"] } });
const mcsrf = r.data.csrf;
check("team member signs in", r.data.user?.role === "member");
r = await call("/admin/users.php", { method: "POST", json: true, csrf: mcsrf, body: { action: "create", name: "X Y", email: "xy@adts.test", password: "longenoughpassword" } });
check("members can't manage the team", r.status === 403);
r = await call("/admin/assistant.php", { method: "POST", json: true, csrf: mcsrf, body: { action: "delete", id: 1 } });
check("members can't edit the assistant", r.status === 403 && sql("SELECT COUNT(*) FROM assistant_qa") === "20");
await call("/admin/logout.php", { method: "POST", json: true, csrf: mcsrf });

/* brute force */
for (let i = 0; i < 5; i++) await call("/admin/login.php", { method: "POST", json: true, body: { email: "nobody@adts.test", password: "guess-" + i } });
r = await call("/admin/login.php", { method: "POST", json: true, body: { email: "nobody@adts.test", password: "guess-again" } });
check("repeated failed sign-ins are throttled", r.status === 429);

/* enquiry rate limit (6 per hour; 4 used above) */
let limited = false;
for (let i = 0; i < 4; i++) {
  r = await call("/enquiry.php", { method: "POST", body: { ...good, token: tok, name: "Rate " + i } });
  if (r.status === 429) limited = true;
}
check("enquiries are rate limited", limited);

console.log(`\n${passed} passed, ${failures.length} failed`);
sql("TRUNCATE rate_limits; TRUNCATE login_attempts;");
process.exit(failures.length ? 1 : 0);
