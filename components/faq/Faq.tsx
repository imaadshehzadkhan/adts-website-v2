"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Search, X } from "lucide-react";
import AdtsMark from "@/components/brand/AdtsMark";

const EASE = [0.16, 1, 0.3, 1] as const;

/* Answers avoid prices, timelines or guarantees — every project is scoped with the client. */
const FAQS: { q: string; a: string; tag: string }[] = [
  {
    tag: "General",
    q: "What does ADTS Technologies do?",
    a: "We design and build websites, mobile apps and custom software — including ADTENZ, our school management system — and we manage social media and digital content for schools, businesses and organizations.",
  },
  {
    tag: "General",
    q: "Do you only work with schools?",
    a: "No. Schools are a big part of our work, but we also build for businesses, NGOs and other organizations — from company websites and online stores to custom software and campaign content.",
  },
  {
    tag: "Process",
    q: "How much does a project cost?",
    a: "Every project is different, so we don’t use fixed price lists. We first understand what you need, then share a clear proposal with the scope and cost before any work begins.",
  },
  {
    tag: "Process",
    q: "How long does it take to build a website or app?",
    a: "It depends on the size and features of the project. We agree on a timeline together during planning, so you know what to expect at each stage.",
  },
  {
    tag: "Process",
    q: "How do we get started?",
    a: "Describe your idea in the assistant above or book a free consultation. We’ll talk through your goals, suggest the right approach and prepare a proposal for you.",
  },
  {
    tag: "ADTENZ",
    q: "What is ADTENZ?",
    a: "ADTENZ is our school management software. Students tap their RFID card to mark attendance, while the admin dashboard, fees, student records and the ADTENZ mobile app stay in sync.",
  },
  {
    tag: "Websites",
    q: "Can you redesign our existing website?",
    a: "Yes. We can refresh the design of your current website or rebuild it completely, keeping the content that matters and improving how it looks and works on every device.",
  },
  {
    tag: "Support",
    q: "Do you help after the project is launched?",
    a: "We can discuss ongoing updates, content and support as part of your project, so your website, app or software keeps serving you well after launch.",
  },
];

function highlight(text: string, q: string) {
  if (!q.trim()) return text;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.map((f, i) => ({ ...f, i })).filter((f) => !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q) || f.tag.toLowerCase().includes(q));
  }, [query]);

  return (
    <section id="faq" className="faq" aria-labelledby="faq-title">
      <div className="faq-in">
        <motion.div
          className="faq-side"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, ease: EASE }}
        >
          <p className="kicker left"><i />Frequently asked questions</p>
          <h2 id="faq-title" className="faq-title">Questions, <span>answered.</span></h2>
          <p className="work-sub">Everything you might want to know before you get in touch. Can&rsquo;t find it? Ask us directly.</p>

          <label className="faq-search">
            <span className="mark-tile sm" aria-hidden="true"><AdtsMark size={17} animated /></span>
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setOpen(null); }}
              placeholder="Search questions — e.g. cost, ADTENZ"
              aria-label="Search frequently asked questions"
            />
            {query ? (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={16} /></button>
            ) : (
              <Search size={17} className="faq-search-ic" aria-hidden="true" />
            )}
          </label>
          <p className="faq-count" aria-live="polite">
            {query ? `${items.length} matching question${items.length === 1 ? "" : "s"}` : `${FAQS.length} questions`}
          </p>
          <Link href="/contact" className="wk-link">Still have a question? Ask us</Link>
        </motion.div>

        <div className="faq-list">
          <AnimatePresence initial={false} mode="popLayout">
            {items.map((f, n) => {
              const on = open === f.i;
              return (
                <motion.div
                  key={f.i}
                  layout
                  className={`faq-item${on ? " on" : ""}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, ease: EASE, delay: Math.min(n, 6) * 0.05 }}
                >
                  <button
                    type="button"
                    className="faq-q"
                    aria-expanded={on}
                    aria-controls={`faq-a-${f.i}`}
                    id={`faq-q-${f.i}`}
                    onClick={() => setOpen(on ? null : f.i)}
                  >
                    <span className="faq-no">{String(f.i + 1).padStart(2, "0")}</span>
                    <span className="faq-q-text">
                      <small>{f.tag}</small>
                      <span>{highlight(f.q, query)}</span>
                    </span>
                    <span className="faq-plus" aria-hidden="true"><Plus size={18} strokeWidth={2.4} /></span>
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        id={`faq-a-${f.i}`}
                        role="region"
                        aria-labelledby={`faq-q-${f.i}`}
                        className="faq-a"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: EASE }}
                      >
                        <motion.p initial={{ y: -6, filter: "blur(4px)" }} animate={{ y: 0, filter: "blur(0px)" }} transition={{ duration: 0.4, ease: EASE, delay: 0.08 }}>
                          {highlight(f.a, query)}
                        </motion.p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {items.length === 0 && (
            <motion.div className="faq-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              No matching questions — <Link href="/contact">ask us directly</Link> and we&rsquo;ll answer.
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
