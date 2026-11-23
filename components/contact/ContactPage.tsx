"use client";

import Hero3D from "@/components/motion/Hero3D";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Copy, Mail, MapPin, Send } from "lucide-react";
import AdtsMark from "@/components/brand/AdtsMark";
import { BRIEF_STORAGE_KEY } from "@/components/navigation/PromptBar";
import { CONTACT } from "@/lib/site";
import { formTracker, track } from "@/lib/analytics";
import { useEnquiry } from "./useEnquiry";
import { WhatsAppIcon, mailLink, waLink } from "./whatsapp";

const EASE = [0.16, 1, 0.3, 1] as const;
const TITLE = "Let’s talk.";
const WHO = ["School", "Business", "Startup", "NGO", "Something else"];
const NEEDS = ["Website", "Mobile app", "Custom software", "ERP / ADTENZ", "Social media", "Not sure yet"];
const STEPS = [
  { t: "We read your message", d: "We go through what you need and get back to you." },
  { t: "A free consultation", d: "We talk through your goals and what you need." },
  { t: "A clear plan", d: "You get a proposal with scope and next steps." },
];

function Methods() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(CONTACT.email); ok = true; } catch {
      // clipboard API unavailable (older browsers, plain http, unfocused page): fall back to a hidden textarea
      const ta = document.createElement("textarea");
      ta.value = CONTACT.email;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand("copy"); } catch { /* copying not allowed */ }
      ta.remove();
    }
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1800); }
  };
  const wa = waLink("Hi ADTS Technologies! I'd like to discuss a project.");
  const items = [
    {
      key: "mail", Icon: Mail, label: "Email us", value: CONTACT.email, href: mailLink("Project enquiry", ""),
      extra: (
        <button type="button" className="ct-copy" onClick={(e) => { e.preventDefault(); copy(); }} aria-label="Copy email address">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={copied ? "y" : "n"} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ duration: 0.2 }}>
              {copied ? <Check size={14} strokeWidth={3} /> : <Copy size={14} />}
            </motion.span>
          </AnimatePresence>
          {copied ? "Copied" : "Copy"}
        </button>
      ),
    },
    { key: "whatsapp", Icon: null, label: "WhatsApp", value: wa ? "+91 88991 99441" : "Use the chat button below", href: wa || "#wa", extra: null },
    { key: "loc", Icon: MapPin, label: "Based in", value: CONTACT.location, href: "", extra: null },
  ];
  return (
    <motion.div className="ct-methods" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.1, delayChildren: 0.7 } }, h: {} }}>
      {items.map(({ key, Icon, label, value, href, extra }) => {
        const inner = (
          <>
            <span className={`ct-m-ic ${key}`}>{Icon ? <Icon size={19} strokeWidth={1.9} /> : <WhatsAppIcon size={21} />}</span>
            <span className="ct-m-t"><small>{label}</small><b>{value}</b></span>
            {extra}
            {href && !extra && <span className="ct-m-go"><ArrowRight size={16} strokeWidth={2.2} /></span>}
          </>
        );
        const v = { h: { opacity: 0, y: 18 }, s: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } };
        if (!href) return <motion.div key={key} className="ct-m" variants={v}>{inner}</motion.div>;
        if (href === "#wa") return (
          <motion.button key={key} type="button" className="ct-m" variants={v} onClick={() => (document.querySelector(".wa-fab") as HTMLButtonElement | null)?.click()}>{inner}</motion.button>
        );
        return <motion.a key={key} className="ct-m" variants={v} href={href} target={key === "whatsapp" ? "_blank" : undefined} rel="noopener noreferrer">{inner}</motion.a>;
      })}
    </motion.div>
  );
}

function Chips({ options, value, onChange, multi }: { options: string[]; value: string[]; onChange: (v: string[]) => void; multi?: boolean }) {
  return (
    <div className="ct-chips">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" className={on ? "on" : ""} aria-pressed={on}
            onClick={() => onChange(multi ? (on ? value.filter((x) => x !== o) : [...value, o]) : on ? [] : [o])}>
            <AnimatePresence initial={false}>
              {on && <motion.span className="ct-chip-tick" initial={{ width: 0, opacity: 0 }} animate={{ width: 16, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}><Check size={13} strokeWidth={3} /></motion.span>}
            </AnimatePresence>
            {o}
          </button>
        );
      })}
    </div>
  );
}

function EnquiryForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [org, setOrg] = useState("");
  const [who, setWho] = useState<string[]>([]);
  const [needs, setNeeds] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [agree, setAgree] = useState(false);
  const [hp, setHp] = useState("");
  const [tried, setTried] = useState(false);
  const enq = useEnquiry("contact_form");
  const ft = useMemo(() => formTracker("contact_form", "Contact page enquiry"), []);

  // pick up a brief typed into the header prompt bar or the services assistant
  useEffect(() => {
    // read after hydration: sessionStorage doesn't exist on the server
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { const b = sessionStorage.getItem(BRIEF_STORAGE_KEY); if (b) setMsg(b); } catch { /* storage unavailable */ }
  }, []);

  // funnel: opened → started → submitted / abandoned (no values are ever sent)
  useEffect(() => { ft.open(); return () => ft.leave(); }, [ft]);
  useEffect(() => {
    const onHide = () => ft.leave();
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, [ft]);
  const field = <T,>(key: string, set: (v: T) => void) => (v: T) => { ft.field(key); set(v); };

  const missing = {
    name: !name.trim(),
    contact: !email.trim() && !phone.trim(),
    message: !msg.trim(),
    consent: !agree,
  };
  const valid = !Object.values(missing).some(Boolean);
  const err = enq.fields;
  const bad = (k: keyof typeof missing, serverKey?: string) => (tried && missing[k]) || Boolean(serverKey && err[serverKey]);

  const body = [
    `Name: ${name.trim()}`,
    org.trim() ? `Organisation: ${org.trim()}` : "",
    who.length ? `I am: ${who.join(", ")}` : "",
    needs.length ? `Interested in: ${needs.join(", ")}` : "",
  ].filter(Boolean).join("\n") + `\n\n${msg.trim()}`;
  const wa = waLink(`Hi ADTS Technologies!\n\n${body}`);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!valid) { ft.error(Object.values(missing).filter(Boolean).length); return; }
    const ref = await enq.send({ name, email, phone, organisation: org, audience: who[0], services: needs, message: msg, consent: agree, website: hp });
    if (!ref) ft.error(0);
    if (ref) {
      ft.submitted();
      try { sessionStorage.removeItem(BRIEF_STORAGE_KEY); } catch { /* storage unavailable */ }
    }
  };

  const sendWhatsApp = () => {
    setTried(true);
    if (!name.trim() || !msg.trim() || !wa) return;
    window.open(wa, "_blank", "noopener");
  };

  if (enq.ref) {
    return (
      <motion.div className="ct-form ct-sent" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: EASE }} role="status">
        <span className="ct-form-border" aria-hidden="true" />
        <motion.span className="ct-sent-ic" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 360, damping: 16, delay: 0.15 }}>
          <Check size={30} strokeWidth={3} />
        </motion.span>
        <h2>Thank you, {name.trim().split(" ")[0]}!</h2>
        <p>Your enquiry has reached the ADTS team. Your reference is <b>{enq.ref}</b>.</p>
        <p className="ct-note">We&rsquo;ll reply to {email.trim() || phone.trim()} soon. Need us sooner? Message us on WhatsApp.</p>
        <div className="ct-actions">
          {wa && <a className="ct-send green" href={waLink(`Hi ADTS Technologies! My enquiry reference is ${enq.ref}.`)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={19} /> WhatsApp us</a>}
          <Link href="/case-studies/" className="wk-link">See our case studies</Link>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.form
      className="ct-form"
      onSubmit={submit}
      initial={{ opacity: 0, y: 40, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: EASE, delay: 0.45 }}
      noValidate
    >
      <span className="ct-form-border" aria-hidden="true" />
      <div className="ct-form-head">
        <span className="mark-tile sm"><AdtsMark size={18} animated /></span>
        <div><b>Tell us about your project</b><small>The first consultation is free.</small></div>
      </div>

      {/* honeypot: hidden from people, irresistible to bots */}
      <label className="ct-hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} name="website" /></label>

      <div className="ct-row">
        <label className={`ct-field${bad("name", "name") ? " err" : ""}`}>
          <span>Your name *</span>
          <input value={name} onChange={(e) => field("name", setName)(e.target.value)} autoComplete="name" placeholder="Full name" />
        </label>
        <label className="ct-field">
          <span>School / organisation</span>
          <input value={org} onChange={(e) => field("organisation", setOrg)(e.target.value)} autoComplete="organization" placeholder="Optional" />
        </label>
      </div>
      <div className="ct-row">
        <label className={`ct-field${bad("contact", "email") ? " err" : ""}`}>
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => field("email", setEmail)(e.target.value)} autoComplete="email" placeholder="you@example.com" />
        </label>
        <label className={`ct-field${bad("contact", "phone") ? " err" : ""}`}>
          <span>Phone / WhatsApp</span>
          <input type="tel" value={phone} onChange={(e) => field("phone", setPhone)(e.target.value)} autoComplete="tel" placeholder="+91" />
        </label>
      </div>

      <div className="ct-group" data-track="off"><span className="ct-lbl">I&rsquo;m a…</span><Chips options={WHO} value={who} onChange={field("audience", (v: string[]) => { if (v[0]) track("service_select", v[0], { audience: v[0], form: "contact_form" }); setWho(v); })} /></div>
      <div className="ct-group" data-track="off"><span className="ct-lbl">I&rsquo;m interested in…</span><Chips options={NEEDS} value={needs} onChange={field("services", (v: string[]) => { const added = v.find((x) => !needs.includes(x)); if (added) track("service_select", added, { service: added, form: "contact_form" }); setNeeds(v); })} multi /></div>

      <label className={`ct-field${bad("message", "message") ? " err" : ""}`}>
        <span>Your message *</span>
        <textarea value={msg} onChange={(e) => field("message", setMsg)(e.target.value)} rows={5} placeholder="What would you like to build? Share as much or as little as you like." />
      </label>

      <label className={`ct-consent${bad("consent", "consent") ? " err" : ""}`}>
        <input type="checkbox" checked={agree} onChange={(e) => field("consent", setAgree)(e.target.checked)} />
        <span>ADTS Technologies may use these details to reply to my enquiry. See our <Link href="/privacy/">privacy notice</Link>.</span>
      </label>

      <AnimatePresence>
        {((tried && !valid) || enq.error) && (
          <motion.p className="ct-err" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            {tried && !valid
              ? missing.contact ? "Please add an email or phone number so we can reply." : missing.consent ? "Please tick the box so we can reply to you." : "Please add your name and a short message."
              : Object.values(err)[0] ?? enq.error}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="ct-actions">
        <button type="submit" className="ct-send" disabled={enq.sending}>
          <Send size={17} strokeWidth={2.2} /> {enq.sending ? "Sending…" : "Send enquiry"} <ArrowRight className="arrow" size={17} strokeWidth={2.4} />
        </button>
        {wa && (
          <button type="button" className="ct-send green" onClick={sendWhatsApp} data-track="whatsapp_click" data-track-label="Contact form — send on WhatsApp">
            <WhatsAppIcon size={19} /> Send on WhatsApp
          </button>
        )}
      </div>
      <p className="ct-note">Your enquiry goes straight to the ADTS team. Prefer email? Write to <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</p>
    </motion.form>
  );
}

export default function ContactPage() {
  return (
    <main className="ct-page">
      <span className="ct-orb a" aria-hidden="true" />
      <span className="ct-orb b" aria-hidden="true" />
      <Hero3D side="right" />
      <div className="ct-wrap">
        <div className="ct-left">
          <motion.p className="kicker" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}>
            <i />Contact<i />
          </motion.p>
          <h1 className="cs-title ct-title" aria-label={TITLE}>
            {[...TITLE].map((ch, i) => (
              <span key={i} className="cs-ch" aria-hidden="true">
                <motion.span initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 + i * 0.04 }}>
                  {ch === " " ? " " : ch}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="ct-lead" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.55 }}>
            Websites, apps, software, ERP or social media — tell us what you have in mind and we&rsquo;ll shape it into a plan with you.
          </motion.p>
          <Methods />
        </div>
        <EnquiryForm />
      </div>

      <section className="ct-steps" aria-label="What happens next">
        <motion.p className="kicker" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}><i />What happens next<i /></motion.p>
        <div className="ct-steps-row">
          <motion.span className="ct-steps-line" aria-hidden="true" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 1.4, ease: EASE, delay: 0.2 }} />
          {STEPS.map((s, i) => (
            <motion.div key={s.t} className="ct-step" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, ease: EASE, delay: 0.25 + i * 0.25 }}>
              <span className="ct-step-n">{i + 1}</span>
              <b>{s.t}</b>
              <p>{s.d}</p>
            </motion.div>
          ))}
        </div>
        <motion.div className="ct-more" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.6 }}>
          <Link href="/#faq" className="wk-link">Read the FAQ</Link>
          <Link href="/case-studies" className="wk-link">See our case studies</Link>
        </motion.div>
      </section>
    </main>
  );
}
