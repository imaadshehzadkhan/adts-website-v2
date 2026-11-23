"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Mail, X } from "lucide-react";
import AdtsMark from "@/components/brand/AdtsMark";
import { CONTACT } from "@/lib/site";
import { track } from "@/lib/analytics";
import { WhatsAppIcon, mailLink, waLink } from "./whatsapp";

const EASE = [0.16, 1, 0.3, 1] as const;
const TOPICS = ["A website", "A mobile app", "Software / ERP", "ADTENZ demo", "Social media"];

/* Floating WhatsApp enquiry: a small chat card that opens WhatsApp with the message ready to send */
export default function WhatsAppFab() {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [shown, setShown] = useState(false);
  const reduce = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  // arrive a moment after load so it doesn't compete with the hero
  useEffect(() => { const t = setTimeout(() => setShown(true), 1400); return () => clearTimeout(t); }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onDown = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (cardRef.current && !cardRef.current.contains(el) && !el.closest(".wa-fab")) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onDown); };
  }, [open]);

  const text = [`Hi ADTS Technologies!${topic ? ` I'm interested in: ${topic}.` : ""}`, msg.trim()].filter(Boolean).join("\n\n");
  const wa = waLink(text);
  const href = wa || mailLink("Enquiry from the website", text);

  return (
    <div className="wa">
      <AnimatePresence>
        {open && (
          <motion.div
            ref={cardRef}
            className="wa-card"
            role="dialog"
            aria-label="Chat with ADTS on WhatsApp"
            initial={{ opacity: 0, y: 20, scale: 0.92, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 14, scale: 0.95, filter: "blur(4px)" }}
            transition={{ duration: 0.4, ease: EASE }}
            style={{ transformOrigin: "100% 100%" }}
          >
            <div className="wa-head">
              <span className="wa-av"><AdtsMark size={22} animated /><i className="wa-online" /></span>
              <span className="wa-who"><b>ADTS Technologies</b><small>{CONTACT.whatsapp ? "Enquiries on WhatsApp" : "Send us a message"}</small></span>
              <button type="button" className="wa-x" onClick={() => setOpen(false)} aria-label="Close"><X size={16} /></button>
            </div>

            <div className="wa-body">
              <motion.div className="wa-bubble" initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.15, duration: 0.4, ease: EASE }}>
                Hi there 👋 What would you like to build? Pick a topic or write us a message.
              </motion.div>
              <motion.div data-track="off" className="wa-topics" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.05, delayChildren: 0.3 } }, h: {} }}>
                {TOPICS.map((t) => (
                  <motion.button key={t} type="button" className={topic === t ? "on" : ""} onClick={() => { if (topic !== t) track("service_select", t, { service: t, form: "whatsapp_chat" }); setTopic(topic === t ? null : t); }}
                    variants={{ h: { opacity: 0, y: 8 }, s: { opacity: 1, y: 0 } }}>
                    {t}
                  </motion.button>
                ))}
              </motion.div>
            </div>

            <div className="wa-compose">
              <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={2} placeholder="Type your message…" aria-label="Your message" />
              <a href={href} target={wa ? "_blank" : undefined} rel="noopener noreferrer" className={`wa-send${wa ? "" : " mail"}`}>
                {wa ? <WhatsAppIcon size={18} /> : <Mail size={17} />}
                {wa ? "Start chat on WhatsApp" : `Send to ${CONTACT.email}`}
                <ArrowRight size={16} strokeWidth={2.4} />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {shown && (
          <motion.button
            type="button"
            className={`wa-fab${open ? " is-open" : ""}`}
            onClick={() => { if (!open) track("form_open", "WhatsApp chat", { form: "whatsapp_chat" }); setOpen((o) => !o); }}
            aria-expanded={open}
            aria-label={open ? "Close WhatsApp enquiry" : "Enquire on WhatsApp"}
            initial={{ scale: 0, rotate: -90, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 18 }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
          >
            {!reduce && !open && <><span className="wa-ping" /><span className="wa-ping d2" /></>}
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={open ? "x" : "wa"} className="wa-ic" initial={{ rotate: -90, scale: 0.5, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 90, scale: 0.5, opacity: 0 }} transition={{ duration: 0.25 }}>
                {open ? <X size={24} strokeWidth={2.4} /> : <WhatsAppIcon size={28} />}
              </motion.span>
            </AnimatePresence>
            {!open && <span className="wa-label">Chat with us</span>}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
