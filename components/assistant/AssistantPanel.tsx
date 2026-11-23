"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUp, Check, Sparkles, X } from "lucide-react";
import AdtsMark from "@/components/brand/AdtsMark";
import { useEnquiry } from "@/components/contact/useEnquiry";
import { publicGet, publicPost } from "@/lib/api";
import { currentSessionId, formTracker, track } from "@/lib/analytics";
import { ASSISTANT_EVENT, type AssistantRequest, type AssistantSource } from "@/lib/assistant";
import { answerLocally, smallTalk } from "@/lib/assistantKb";
import { questionLoggingAllowed } from "@/lib/consent";
import { BRIEF_STORAGE_KEY } from "@/components/navigation/PromptBar";

const EASE = [0.16, 1, 0.3, 1] as const;

type Rec = { key: string; label: string; href: string };
type Reply = { answered: boolean; answer: string; qa_id: number | null; matched_question?: string; cta?: { label: string; href: string } | null; recommendations: Rec[]; related: { id: number; question: string; local?: boolean }[] };
type Msg = { id: number; role: "user" | "bot"; text: string; reply?: Reply; pending?: boolean; error?: boolean };

const FALLBACK_SUGGESTIONS = [
  { id: 1, question: "What services does ADTS Technologies offer?" },
  { id: 3, question: "What is ADTENZ?" },
  { id: 10, question: "How much does a website or app cost?" },
  { id: 14, question: "How do I contact you or book a consultation?" },
];

let msgId = 0;

/* how long the answer takes to write itself out */
const WORD_MS = 13;
const typeMs = (text: string) => text.split(/\s+/).length * WORD_MS + 120;
const wait = (ms: number) => new Promise<null>((res) => setTimeout(() => res(null), ms));

const THINK_STEPS = ["Reading your question", "Searching the ADTS knowledge base", "Matching the right services"];

/* What the assistant shows while it "thinks": the ADTS mark spins inside a ring,
   a progress line runs and the current step shimmers. */
function Thinking() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(s + 1, THINK_STEPS.length - 1)), 190);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="as-think" role="status" aria-label="The assistant is thinking">
      <span className="as-think-mark"><AdtsMark size={17} animated /></span>
      <div className="as-think-body">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={step} className="as-think-t" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
            {THINK_STEPS[step]}…
          </motion.span>
        </AnimatePresence>
        <span className="as-think-bar"><i /></span>
      </div>
    </div>
  );
}

/* Reveals the answer a few words at a time; each word fades and lifts into place. */
function TypedAnswer({ text, instant }: { text: string; instant: boolean }) {
  const words = useMemo(() => text.split(/(\s+)/), [text]);
  const [n, setN] = useState(instant ? words.length : 0);
  useEffect(() => {
    if (n >= words.length) return;
    const t = setTimeout(() => setN((x) => Math.min(words.length, x + 6)), WORD_MS * 3);
    return () => clearTimeout(t);
  }, [n, words.length]);
  return (
    <p>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.slice(0, n).map((w, i) => (/^\s+$/.test(w) ? w : <span key={i} className={instant ? undefined : "as-w"}>{w}</span>))}
        {n < words.length && <i className="as-caret" />}
      </span>
    </p>
  );
}

/* Inline enquiry, shown when the assistant can't answer (or on request). */
function MiniEnquiry({ question, services, audience, source, onDone }: { question: string; services: string[]; audience?: string; source: AssistantSource; onDone: (ref: string) => void }) {
  const enq = useEnquiry(source === "services_explorer" ? "services_explorer" : "assistant");
  const ft = useMemo(() => formTracker(source === "services_explorer" ? "services_explorer" : "assistant_enquiry", "Assistant enquiry"), [source]);
  const [f, setF] = useState({ name: "", contact: "", message: question, consent: false, website: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    ft.field(k);
    setF((s) => ({ ...s, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));
  };
  useEffect(() => { ft.open(); return () => ft.leave(); }, [ft]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEmail = f.contact.includes("@");
    const ref = await enq.send({ name: f.name, email: isEmail ? f.contact : "", phone: isEmail ? "" : f.contact, message: f.message, services, audience, consent: f.consent, website: f.website });
    if (ref) { ft.submitted(); onDone(ref); } else ft.error(0);
  };

  const err = enq.fields;
  return (
    <motion.form className="as-form" onSubmit={submit} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} noValidate>
      <b>Send us a quick enquiry</b>
      <input className="as-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} name="website" />
      <label className={err.name ? "err" : ""}><span>Name</span><input value={f.name} onChange={set("name")} autoComplete="name" /></label>
      <label className={err.email || err.phone ? "err" : ""}><span>Email or phone</span><input value={f.contact} onChange={set("contact")} autoComplete="email" inputMode="email" /></label>
      <label className={err.message ? "err" : ""}><span>Message</span><textarea value={f.message} onChange={set("message")} rows={3} /></label>
      <label className={`as-consent${err.consent ? " err" : ""}`}>
        <input type="checkbox" checked={f.consent} onChange={set("consent")} />
        <span>ADTS may use these details to reply to my enquiry. <Link href="/privacy/">Privacy notice</Link></span>
      </label>
      {enq.error && <p className="as-err" role="alert">{Object.values(err)[0] ?? enq.error}</p>}
      <button type="submit" className="as-send" disabled={enq.sending}>{enq.sending ? "Sending…" : <>Send enquiry <ArrowRight size={15} strokeWidth={2.4} /></>}</button>
    </motion.form>
  );
}

export default function AssistantPanel() {
  const [open, setOpen] = useState(false);
  const [ctx, setCtx] = useState<AssistantRequest>({ source: "assistant" });
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [suggestions, setSuggestions] = useState(FALLBACK_SUGGESTIONS);
  const [enquiryFor, setEnquiryFor] = useState<string | null>(null);
  const [doneRef, setDoneRef] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastQuestion = [...msgs].reverse().find((m) => m.role === "user")?.text ?? "";

  const reduce = useReducedMotion();
  const reduceRef = useRef(reduce);
  useEffect(() => { reduceRef.current = reduce; }, [reduce]);

  const ask = useCallback(async (q: string, request: AssistantRequest, qaId?: number) => {
    const userMsg: Msg = { id: ++msgId, role: "user", text: q };
    const botMsg: Msg = { id: ++msgId, role: "bot", text: "", pending: true };
    setMsgs((m) => [...m, userMsg, botMsg]);
    setBusy(true);
    const think = wait(reduceRef.current ? 0 : 420); // a short beat so the reply doesn't feel canned

    // greetings and thanks need no knowledge base
    const chat = qaId ? null : smallTalk(q);
    if (chat) {
      await think;
      setBusy(false);
      setMsgs((m) => m.map((x) => (x.id === botMsg.id ? { ...x, pending: false, text: chat, reply: { answered: true, answer: chat, qa_id: null, recommendations: [], related: [] } } : x)));
      return;
    }

    const consent = questionLoggingAllowed();
    const local = answerLocally(q, request.services ?? []);
    const server = publicPost<Reply>("assistant.php", {
      ...(qaId ? { qa_id: qaId } : { q }),
      services: request.services ?? [],
      source: request.source,
      consent,
      sid: consent ? currentSessionId() : undefined,
    }, 4000);
    // a confident built-in answer only waits briefly for the server (which still logs the question);
    // otherwise the server — where the team edits answers — gets the final say
    const fromServer = local.answered && local.score >= 60 ? await Promise.race([server, wait(700)]) : await server;
    await think;
    setBusy(false);

    const useServer = !!fromServer?.ok && (fromServer.answered || !local.answered);
    const r: Reply = useServer && fromServer?.ok
      ? fromServer
      : { ...local, related: local.related.map((x) => ({ ...x, local: true })) }; // built-in ids don't match the database's
    track("assistant_query", r.answered ? r.matched_question : "Unanswered question", { answered: r.answered, qa: r.qa_id ?? undefined, source: request.source });
    if (!r.answered) {
      track("assistant_fallback", "Offered enquiry form", { source: request.source });
      setTimeout(() => setEnquiryFor(q), reduceRef.current ? 0 : typeMs(r.answer)); // after the answer has been written
    }
    setMsgs((m) => m.map((x) => (x.id === botMsg.id ? { ...x, pending: false, text: r.answer, reply: r } : x)));
  }, []);

  // open requests from the hero prompt bar, the Ask ADTS button and the Services Explorer
  useEffect(() => {
    const onOpen = (e: Event) => {
      const req = (e as CustomEvent<AssistantRequest>).detail;
      setCtx(req);
      setOpen(true);
      setDoneRef("");
      track("assistant_open", req.source.replace("_", " "), { source: req.source });
      if (req.q?.trim()) {
        setEnquiryFor(null);
        ask(req.q.trim(), req);
      }
    };
    window.addEventListener(ASSISTANT_EVENT, onOpen);
    return () => window.removeEventListener(ASSISTANT_EVENT, onOpen);
  }, [ask]);

  useEffect(() => {
    if (!open) return;
    publicGet<{ suggestions: { id: number; question: string }[] }>("assistant.php").then((r) => { if (r.ok && r.suggestions.length) setSuggestions(r.suggestions); });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    document.documentElement.classList.add("as-lock");
    const t = setTimeout(() => inputRef.current?.focus(), 350);
    return () => { window.removeEventListener("keydown", onKey); document.documentElement.classList.remove("as-lock"); clearTimeout(t); };
  }, [open]);

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }); }, [msgs, enquiryFor, doneRef]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || busy) return;
    setInput("");
    setEnquiryFor(null);
    ask(q, { ...ctx, source: ctx.source });
  };

  const toContact = () => {
    try { sessionStorage.setItem(BRIEF_STORAGE_KEY, enquiryFor ?? lastQuestion); } catch { /* storage unavailable */ }
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="as-scrim" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />
          <motion.aside
            className="as"
            role="dialog"
            aria-modal="true"
            aria-label="ADTS Assistant"
            initial={{ x: "105%", opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "105%", opacity: 0.6 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <header className="as-head">
              <span className="as-av"><AdtsMark size={22} animated /></span>
              <span className="as-who"><b>ADTS Assistant</b><small>Instant answers to common questions</small></span>
              <button type="button" className="as-x" onClick={() => setOpen(false)} aria-label="Close assistant"><X size={17} /></button>
            </header>

            <div className="as-body" ref={listRef}>
              <div className="as-msg bot">
                <p>Hi! Ask me about our websites, apps, software, ADTENZ, social media or the companies we&rsquo;ve worked with — or pick a question below.</p>
                {(ctx.services?.length ?? 0) > 0 && <p className="as-ctx">You picked: {ctx.services!.join(", ")}{ctx.audience ? ` · ${ctx.audience}` : ""}</p>}
              </div>
              {msgs.length === 0 && (
                <div className="as-sugs" data-track="off">
                  {suggestions.map((s, i) => (
                    <motion.button key={s.id} type="button" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}
                      onClick={() => ask(s.question, ctx, s.id)}>
                      <Sparkles size={13} /> {s.question}
                    </motion.button>
                  ))}
                </div>
              )}

              {msgs.map((m) => (
                <motion.div key={m.id} className={`as-msg ${m.role}${m.error ? " error" : ""}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}>
                  {m.pending ? (
                    <Thinking />
                  ) : (
                    <>
                      <TypedAnswer text={m.text} instant={!!reduce || !!m.error} />
                      <motion.div className="as-extras" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: reduce ? 0 : typeMs(m.text) / 1000 }}>
                      {m.reply?.cta && (
                        <Link href={m.reply.cta.href} className="as-cta" onClick={() => setOpen(false)}>{m.reply.cta.label} <ArrowRight size={14} strokeWidth={2.4} /></Link>
                      )}
                      {m.reply && m.reply.recommendations.length > 0 && (
                        <div className="as-recs">
                          <small>{m.reply.answered ? "Related services" : "This sounds like"}</small>
                          {m.reply.recommendations.map((r) => (
                            <Link key={r.key} href={r.href} className="as-rec" data-track="service_select" data-track-label={r.label} onClick={() => setOpen(false)}>{r.label}</Link>
                          ))}
                        </div>
                      )}
                      {m.reply && m.reply.related.length > 0 && (
                        <div className="as-related" data-track="off">
                          {m.reply.related.map((r) => (
                            <button key={r.id} type="button" onClick={() => { setEnquiryFor(null); ask(r.question, ctx, r.local ? undefined : r.id); }}>{r.question}</button>
                          ))}
                        </div>
                      )}
                      {m.reply?.answered && m.reply.qa_id !== null && (
                        <button type="button" className="as-more" data-track="off" onClick={() => setEnquiryFor(lastQuestion)}>Still have questions? Ask the team</button>
                      )}
                      </motion.div>
                    </>
                  )}
                </motion.div>
              ))}

              {doneRef ? (
                <motion.div className="as-done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <span><Check size={18} strokeWidth={3} /></span>
                  <b>Thanks — your enquiry was sent.</b>
                  <p>Your reference is <strong>{doneRef}</strong>. Someone from ADTS will get back to you soon.</p>
                </motion.div>
              ) : enquiryFor !== null && (
                <>
                  <MiniEnquiry key={enquiryFor} question={enquiryFor} services={ctx.services ?? []} audience={ctx.audience} source={ctx.source} onDone={(ref) => { setDoneRef(ref); setEnquiryFor(null); }} />
                  <Link href="/contact/" className="as-full" onClick={toContact}>Prefer the full contact form? <ArrowRight size={13} /></Link>
                </>
              )}
            </div>

            <form className="as-input" onSubmit={submit}>
              <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a question…" aria-label="Ask the ADTS Assistant" maxLength={300} enterKeyHint="send" />
              <button type="submit" disabled={!input.trim() || busy} aria-label="Send question"><ArrowUp size={18} strokeWidth={2.4} /></button>
            </form>
            <p className="as-note">Instant answers from the ADTS knowledge base. <Link href="/privacy/" onClick={() => setOpen(false)}>Privacy</Link></p>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
