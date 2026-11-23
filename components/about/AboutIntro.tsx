"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, AudioLines, BadgeCheck, Code2, Globe, GraduationCap, MapPin, Smartphone, Users } from "lucide-react";
import AdtsMark from "@/components/brand/AdtsMark";
import { FallingLeaves, Valley } from "./About";

const EASE = [0.16, 1, 0.3, 1] as const;

const FACTS = [
  { Icon: BadgeCheck, t: "Government-recognised startup" },
  { Icon: MapPin, t: "Based in Kashmir" },
  { Icon: Users, t: "Engineers & creators" },
];

const OFFER = [
  { Icon: Code2, t: "Software Development", k: "Service" },
  { Icon: Globe, t: "Web Development", k: "Service" },
  { Icon: Smartphone, t: "App Development", k: "Service" },
  { Icon: GraduationCap, t: "ADTENZ", k: "Product", href: "/products#adtenz" },
  { Icon: AudioLines, t: "Kashmiri Marsiya App", k: "Product", href: "/products#marsiya" },
];

/* Home-page introduction to the company; the full story lives on /about */
export default function AboutIntro() {
  return (
    <section id="about" className="ai" aria-labelledby="ai-title">
      <div className="ai-in">
        <div className="ai-copy">
          <motion.p className="kicker" initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE }}>
            <i />About ADTS<i />
          </motion.p>
          <motion.h2 id="ai-title" className="ai-title" initial="h" whileInView="s" viewport={{ once: true, margin: "-60px" }} variants={{ s: { transition: { staggerChildren: 0.07 } }, h: {} }}>
            {["Driving", "digital", "transformation"].map((w) => (
              <span key={w} className="ab-wm"><motion.span variants={{ h: { y: "110%" }, s: { y: "0%", transition: { duration: 0.85, ease: EASE } } }}>{w}</motion.span></span>
            ))}
            <br />
            {["through", "innovation", "&", "scalable", "tech."].map((w) => (
              <span key={w} className="ab-wm accent"><motion.span variants={{ h: { y: "110%" }, s: { y: "0%", transition: { duration: 0.85, ease: EASE } } }}>{w}</motion.span></span>
            ))}
          </motion.h2>

          <motion.p className="ai-p" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE, delay: 0.25 }}>
            We are a <b>government recognised startup based in Kashmir</b> — a team of engineers and creators turning visionary ideas
            into high-quality, world-class products. Strong technical building blocks and clean, professional design help schools and
            businesses succeed and grow over time.
          </motion.p>

          <motion.ul className="ai-facts" initial="h" whileInView="s" viewport={{ once: true }} variants={{ s: { transition: { staggerChildren: 0.08, delayChildren: 0.35 } }, h: {} }}>
            {FACTS.map(({ Icon, t }) => (
              <motion.li key={t} variants={{ h: { opacity: 0, y: 10, scale: 0.95 }, s: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: EASE } } }}>
                <Icon size={15} strokeWidth={2.1} /> {t}
              </motion.li>
            ))}
          </motion.ul>

          <motion.blockquote className="ai-quote" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE, delay: 0.45 }}>
            <motion.span className="ai-quote-bar" initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE, delay: 0.6 }} />
            <b>Software is an asset, not an overhead.</b>
            <span>Every line of code we write is a long-term investment in your growth and scalability.</span>
          </motion.blockquote>

          <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE, delay: 0.55 }}>
            <Link href="/about" className="btn btn-primary ai-btn">More about us <ArrowRight className="arrow" size={17} strokeWidth={2.4} /></Link>
          </motion.div>
        </div>

        <motion.div className="ai-visual" initial={{ opacity: 0, y: 40, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.9, ease: EASE }}>
          <div className="ai-scene">
            <FallingLeaves count={7} />
            <motion.div className="ai-mark" initial={{ scale: 0.6, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 220, damping: 16, delay: 0.3 }}>
              <AdtsMark size={46} animated />
            </motion.div>
            <span className="ai-place"><MapPin size={13} strokeWidth={2.2} /> Kashmir, India</span>
            <Valley parallax={false} />
          </div>

          <motion.div className="ai-offer" initial="h" whileInView="s" viewport={{ once: true }} variants={{ s: { transition: { staggerChildren: 0.07, delayChildren: 0.4 } }, h: {} }}>
            {OFFER.map(({ Icon, t, k, href }) => {
              const inner = (<><span className="ai-offer-ic"><Icon size={16} strokeWidth={1.9} /></span><span><small>{k}</small><b>{t}</b></span></>);
              const v = { h: { opacity: 0, y: 14 }, s: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };
              return href
                ? <motion.div key={t} variants={v}><Link href={href} className="ai-chip prod">{inner}</Link></motion.div>
                : <motion.div key={t} variants={v}><span className="ai-chip">{inner}</span></motion.div>;
            })}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
