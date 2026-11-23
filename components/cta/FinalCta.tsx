"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Mail, MessageCircle, Phone } from "lucide-react";
import AdtsMark from "@/components/brand/AdtsMark";
import { BRIEF_STORAGE_KEY } from "@/components/navigation/PromptBar";
import { CONTACT } from "@/lib/site";

const EASE = [0.16, 1, 0.3, 1] as const;
const LINE1 = "Have an idea?";
const LINE2 = "Let’s build it together.";

function Chars({ text, delay, className }: { text: string; delay: number; className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      {text.split(" ").map((w, wi, arr) => (
        <span key={wi} className="cta-w">
          {[...w].map((c, ci) => (
            <motion.span
              key={ci}
              className="cta-c"
              variants={{ hidden: { y: "110%", opacity: 0 }, show: { y: "0%", opacity: 1 } }}
              transition={{ duration: 0.7, ease: EASE, delay: delay + (wi * 5 + ci) * 0.025 }}
            >
              {c}
            </motion.span>
          ))}
          {wi < arr.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

export default function FinalCta() {
  // pick up an enquiry written in the header prompt bar or the services assistant
  const [brief, setBrief] = useState("");
  useEffect(() => {
    const read = () => { try { setBrief(sessionStorage.getItem(BRIEF_STORAGE_KEY) ?? ""); } catch { /* storage unavailable */ } };
    read();
    const onBrief = (e: Event) => setBrief((e as CustomEvent<string>).detail ?? "");
    window.addEventListener("adts:brief", onBrief);
    return () => window.removeEventListener("adts:brief", onBrief);
  }, []);

  const waHref = CONTACT.whatsapp ? `https://wa.me/${CONTACT.whatsapp}${brief ? `?text=${encodeURIComponent(brief)}` : ""}` : "";
  const hasContact = Boolean(CONTACT.email || CONTACT.phone || CONTACT.whatsapp);

  return (
    <section id="contact" className="cta" aria-labelledby="cta-title">
      <motion.div
        className="cta-card"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        variants={{ hidden: { opacity: 0, y: 40, scale: 0.97 }, show: { opacity: 1, y: 0, scale: 1 } }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        {/* motion backdrop */}
        <div className="cta-bg" aria-hidden="true">
          <span className="cta-ring r1" /><span className="cta-ring r2" /><span className="cta-ring r3" />
          <span className="cta-orb" />
          <span className="cta-grid" />
          <span className="cta-mark"><AdtsMark size={520} tone="white" animated /></span>
        </div>

        <div className="cta-in">
          <motion.p
            className="cta-kicker"
            variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.2 }}
          >
            <span className="mark-tile sm"><AdtsMark size={17} animated /></span> Let&rsquo;s talk
          </motion.p>

          <h2 id="cta-title" className="cta-title" aria-label={`${LINE1} ${LINE2}`}>
            <Chars text={LINE1} delay={0.3} className="l1" />
            <Chars text={LINE2} delay={0.55} className="l2" />
          </h2>

          <motion.p
            className="cta-sub"
            variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.9 }}
          >
            Websites, apps, school software or social media — tell us what you have in mind and we&rsquo;ll shape it
            into a plan with you. The first consultation is free.
          </motion.p>

          <motion.div
            className="cta-actions"
            variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.6, ease: EASE, delay: 1.05 }}
          >
            <Link href="/contact/" className="cta-btn primary">
              <Mail size={18} /> Book a free consultation <ArrowRight className="arrow" size={18} strokeWidth={2.4} />
            </Link>
            {waHref && (
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="cta-btn ghost">
                <MessageCircle size={18} /> WhatsApp us
              </a>
            )}
            {CONTACT.phone && (
              <a href={`tel:${CONTACT.phone.replace(/\s+/g, "")}`} className="cta-btn ghost">
                <Phone size={18} /> {CONTACT.phone}
              </a>
            )}
            {!hasContact && <Link href="/portfolio" className="cta-btn ghost">See our work</Link>}
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
