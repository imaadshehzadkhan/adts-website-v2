"use client";

import Hero3D from "@/components/motion/Hero3D";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  AudioLines,
  BarChart3,
  Bell,
  BookOpen,
  CreditCard,
  LayoutDashboard,
  Mic2,
  Podcast,
  Search,
  Smartphone,
  Users,
  Wallet,
  Wifi,
} from "lucide-react";
import { AdtenzVisual, SoftwareVisual } from "@/components/schools/SchoolSolutions";
import AdtsMark from "@/components/brand/AdtsMark";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ───────────────────────── Hero ───────────────────────── */

const TITLE = "Our Products.";

function ProductsHero() {
  return (
    <header className="pr-hero">
      <Hero3D side="right" />
      <span className="pr-orb a" aria-hidden="true" />
      <span className="pr-orb b" aria-hidden="true" />
      <motion.p className="kicker" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}>
        <i />Built &amp; run by ADTS<i />
      </motion.p>
      <h1 className="cs-title" aria-label={TITLE}>
        {[...TITLE].map((ch, i) => (
          <span key={i} className="cs-ch" aria-hidden="true">
            <motion.span initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 + i * 0.035 }}>
              {ch === " " ? " " : ch}
            </motion.span>
          </span>
        ))}
      </h1>
      <motion.p className="sec-sub" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.55 }}>
        Software and apps we designed and built ourselves — for schools, and for the culture of Kashmir.
      </motion.p>

      <div className="pr-pick">
        {[
          { href: "#adtenz", name: "ADTENZ", sub: "School management · RFID attendance", Icon: CreditCard },
          { href: "#marsiya", name: "Kashmiri Marsiya", sub: "Mobile app · Android & iOS", Icon: AudioLines },
        ].map((p, i) => (
          <motion.a
            key={p.href}
            href={p.href}
            className="pr-pick-card"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.7 + i * 0.12 }}
            whileHover={{ y: -4 }}
          >
            <span className="pr-pick-ic"><p.Icon size={18} strokeWidth={1.8} /></span>
            <span className="pr-pick-t"><b>{p.name}</b><small>{p.sub}</small></span>
            <span className="pr-pick-go"><ArrowDown size={15} strokeWidth={2} /></span>
          </motion.a>
        ))}
      </div>
    </header>
  );
}

/* ───────────────────────── ADTENZ ───────────────────────── */

const FLOW = [
  { Icon: CreditCard, t: "Tap the card", d: "A student taps their RFID ID card on the reader at the gate." },
  { Icon: Wifi, t: "Attendance recorded", d: "ADTENZ marks them present instantly — no registers, no roll call." },
  { Icon: LayoutDashboard, t: "Dashboard updates", d: "Admins and teachers see the whole school's attendance live." },
  { Icon: Bell, t: "Shown in the app", d: "Attendance and school updates reach the ADTENZ app on mobile." },
];

const MODULES = [
  { Icon: CreditCard, t: "RFID card attendance", d: "Students tap their ID card; attendance is recorded instantly." },
  { Icon: LayoutDashboard, t: "Admin & teacher dashboard", d: "The whole school at a glance, live." },
  { Icon: Wallet, t: "Fee management", d: "Track fees collected and what's still due." },
  { Icon: Users, t: "Students, classes & records", d: "Every record and report in one place." },
  { Icon: BarChart3, t: "Reports", d: "Attendance and fee reports when you need them." },
  { Icon: Smartphone, t: "ADTENZ app", d: "School information and updates on mobile." },
];

/* the four steps light up one after another, and the beam travels between them */
function RfidFlow() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-25% 0px -25% 0px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % FLOW.length), 1900);
    return () => clearTimeout(t);
  }, [step, inView, reduce]);

  return (
    <div ref={ref} className="pr-flow" role="list">
      <div className="pr-flow-track" aria-hidden="true">
        <motion.span className="pr-flow-fill" animate={{ scaleX: step / (FLOW.length - 1) }} transition={{ duration: 0.9, ease: EASE }} />
        <motion.span className="pr-flow-dot" animate={{ left: `${(step / (FLOW.length - 1)) * 100}%` }} transition={{ duration: 0.9, ease: EASE }} />
      </div>
      {FLOW.map(({ Icon, t, d }, i) => (
        <motion.div
          key={t}
          role="listitem"
          className={`pr-step${i <= step ? " done" : ""}${i === step ? " now" : ""}`}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE, delay: i * 0.1 }}
          onMouseEnter={() => setStep(i)}
        >
          <span className="pr-step-ic">
            <Icon size={18} strokeWidth={1.8} />
            {i === step && <motion.span key={step} className="pr-step-ring" initial={{ scale: 0.6, opacity: 0.7 }} animate={{ scale: 1.9, opacity: 0 }} transition={{ duration: 1.1, ease: EASE }} />}
          </span>
          <small>Step {i + 1}</small>
          <b>{t}</b>
          <p>{d}</p>
        </motion.div>
      ))}
    </div>
  );
}

const VIEWS = [
  { id: "attendance", label: "Attendance & app", View: AdtenzVisual },
  { id: "dashboard", label: "Dashboard & fees", View: SoftwareVisual },
];

function AdtenzStage() {
  const [v, setV] = useState(0);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  useEffect(() => {
    if (reduce || !inView) return;
    const t = setTimeout(() => setV((x) => (x + 1) % VIEWS.length), 7000);
    return () => clearTimeout(t);
  }, [v, reduce, inView]);
  const View = VIEWS[v].View;

  return (
    <div ref={ref} className="pr-stage">
      <div className="pr-stage-top">
        <div className="az-modes" role="tablist" aria-label="ADTENZ views">
          {VIEWS.map((m, i) => (
            <button key={m.id} type="button" role="tab" aria-selected={i === v} className={i === v ? "on" : ""} onClick={() => setV(i)}>
              {i === v && <motion.span layoutId="pr-mode" className="az-mode-bg" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <span className="lbl">{m.label}</span>
            </button>
          ))}
        </div>
        <span className="pr-illus">Illustrative preview</span>
      </div>
      <div className="pr-stage-view">
        <AnimatePresence mode="wait">
          <motion.div key={VIEWS[v].id} initial={{ opacity: 0, y: 16, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -12, filter: "blur(6px)" }} transition={{ duration: 0.45, ease: EASE }}>
            {inView && <View />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Adtenz() {
  return (
    <section id="adtenz" className="pr-sec pr-adtenz" aria-labelledby="adtenz-title">
      <div className="pr-split">
        <motion.div className="pr-copy" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, ease: EASE }}>
          <span className="pr-badge"><i /> Product 01 · School management</span>
          <h2 id="adtenz-title" className="pr-name">ADTENZ<span>.</span></h2>
          <p className="pr-tagline">Your whole school, in one system.</p>
          <p className="pr-desc">
            Our own school management software. Students tap their RFID card and attendance is marked — while the admin dashboard, fees, records and the ADTENZ app all stay in sync.
          </p>
          <div className="pr-actions">
            <Link href="/contact" className="btn btn-primary">Request a demo <ArrowRight size={16} strokeWidth={2.2} /></Link>
            <Link href="/services" className="btn btn-secondary">For schools</Link>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}>
          <AdtenzStage />
        </motion.div>
      </div>

      <div className="pr-sub-head">
        <p className="kicker"><i />How RFID attendance works<i /></p>
      </div>
      <RfidFlow />

      <div className="pr-sub-head">
        <p className="kicker"><i />What&rsquo;s inside<i /></p>
      </div>
      <motion.div className="pr-mods" initial="h" whileInView="s" viewport={{ once: true, margin: "-60px" }} variants={{ s: { transition: { staggerChildren: 0.07 } }, h: {} }}>
        {MODULES.map(({ Icon, t, d }) => (
          <motion.div key={t} className="pr-mod" variants={{ h: { opacity: 0, y: 20, scale: 0.97 }, s: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: EASE } } }}>
            <span className="pr-mod-ic"><Icon size={17} strokeWidth={1.8} /></span>
            <b>{t}</b>
            <p>{d}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

/* ───────────────────────── Kashmiri Marsiya ───────────────────────── */

const M_FEATURES = [
  { Icon: BookOpen, t: "Elegies & recitations", d: "Marsiya and Noha collections, in audio and written form." },
  { Icon: Search, t: "Search everything", d: "Find a Marsiya, a Noha or a reciter in seconds." },
  { Icon: Mic2, t: "Zakirs & Noha Khwans", d: "Recommended reciters, each with their own collection." },
  { Icon: Podcast, t: "Podcasts & episodes", d: "Listen to episodes alongside the recitations." },
  { Icon: AudioLines, t: "Audio collection", d: "Browse recent and popular audio with simple filters." },
  { Icon: Smartphone, t: "Android & iOS", d: "Available on both platforms." },
];

const PHONES = [
  { src: "/work/marsiya-splash.jpg", alt: "Kashmiri Marsiya app — splash screen" },
  { src: "/work/marsiya-home.jpg", alt: "Kashmiri Marsiya app — home screen" },
  { src: "/work/marsiya-list.jpg", alt: "Kashmiri Marsiya app — recitations list" },
];

function Phones() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const y0 = useTransform(p, [0, 1], [80, -40]);
  const y1 = useTransform(p, [0, 1], [20, -20]);
  const y2 = useTransform(p, [0, 1], [110, -60]);
  const r0 = useTransform(p, [0, 0.5, 1], [-14, -8, -4]);
  const r2 = useTransform(p, [0, 0.5, 1], [14, 8, 4]);
  const ys = [y0, y1, y2];
  const rs = [r0, undefined, r2];

  return (
    <div ref={ref} className="mr-phones">
      <span className="mr-wave" aria-hidden="true">
        {Array.from({ length: 28 }).map((_, i) => <i key={i} style={{ animationDelay: `${(i % 7) * 0.12}s` }} />)}
      </span>
      {PHONES.map((ph, i) => (
        <motion.div key={ph.src} className={`mr-phone p${i}`} style={{ y: ys[i], rotate: rs[i] }}
          initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.8, ease: EASE, delay: i * 0.12 }}>
          <div className="mr-phone-scr">
            <Image src={ph.src} alt={ph.alt} fill sizes="(max-width: 700px) 40vw, 240px" style={{ objectFit: "cover", objectPosition: "50% 0" }} />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function Marsiya() {
  return (
    <section id="marsiya" className="pr-sec pr-marsiya" aria-labelledby="marsiya-title">
      <div className="pr-split rev">
        <Phones />
        <motion.div className="pr-copy" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, ease: EASE }}>
          <span className="pr-badge"><i /> Product 02 · Culture &amp; community</span>
          <h2 id="marsiya-title" className="pr-name sm">Kashmiri Marsiya<span>.</span></h2>
          <p className="pr-tagline">A heritage of recitation, in your pocket.</p>
          <p className="pr-desc">
            An app that brings Kashmiri Marsiya, Noha and Zakir recitations — audio and written collections — to mobile, so they are easy to find, enjoy and preserve.
          </p>
          <motion.ul className="mr-feats" initial="h" whileInView="s" viewport={{ once: true }} variants={{ s: { transition: { staggerChildren: 0.07, delayChildren: 0.2 } }, h: {} }}>
            {M_FEATURES.map(({ Icon, t, d }) => (
              <motion.li key={t} variants={{ h: { opacity: 0, x: -14 }, s: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE } } }}>
                <span><Icon size={15} strokeWidth={1.8} /></span>
                <div><b>{t}</b><small>{d}</small></div>
              </motion.li>
            ))}
          </motion.ul>
          <div className="pr-actions">
            <Link href="/case-studies/marsiya" className="btn btn-primary">Read the case study <ArrowRight size={16} strokeWidth={2.2} /></Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ───────────────────────── Closing band ───────────────────────── */

function Band() {
  return (
    <section className="pr-band">
      <motion.div className="pr-band-in" initial={{ opacity: 0, y: 24, scale: 0.98 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE }}>
        <span className="mark-tile"><AdtsMark size={26} animated /></span>
        <div>
          <b>Have a product idea of your own?</b>
          <p>We design, build and launch software and apps — from first sketch to the app store.</p>
        </div>
        <Link href="/contact" className="btn btn-primary">Talk to us <ArrowRight size={16} strokeWidth={2.2} /></Link>
      </motion.div>
    </section>
  );
}

export default function Products() {
  return (
    <main className="pr-page">
      <ProductsHero />
      <Adtenz />
      <Marsiya />
      <Band />
    </main>
  );
}
