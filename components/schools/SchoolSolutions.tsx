"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import AdtsMark from "@/components/brand/AdtsMark";
import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Calendar,
  Camera,
  Check,
  CreditCard,
  Globe,
  GraduationCap,
  Heart,
  Image as ImageIcon,
  LayoutDashboard,
  Megaphone,
  Play,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;

type SolutionId = "websites" | "adtenz" | "social";

const SOLUTIONS: {
  id: SolutionId;
  name: string;
  sub: string;
  Icon: typeof Globe;
  featured?: boolean;
  eyebrow: string;
  title: string;
  desc: string;
  features: { t: string; d: string }[];
  illustrative?: boolean;
}[] = [
  {
    id: "websites",
    name: "School Websites",
    sub: "Your school’s front door, online",
    Icon: Globe,
    eyebrow: "School websites",
    title: "A website parents trust at first glance.",
    desc: "Modern, mobile-friendly school websites that present your school with confidence and keep every parent informed — like the sites we’ve built for The Heritage School, Little Buds and Pioneer Institute.",
    features: [
      { t: "Admissions & enquiries", d: "Clear admission pages that turn interest into applications." },
      { t: "Events, news & notices", d: "Keep parents and students up to date." },
      { t: "Gallery & virtual tour", d: "Show your campus, people and achievements." },
      { t: "Mobile-friendly design", d: "Looks great on every phone, tablet and laptop." },
    ],
  },
  {
    id: "adtenz",
    name: "ADTENZ",
    sub: "School management · RFID · App",
    Icon: GraduationCap,
    featured: true,
    eyebrow: "Featured · Our product",
    title: "ADTENZ — your whole school, in one system.",
    desc: "Our own school management software. Students tap their RFID card and attendance is marked — while the admin dashboard, fees, records and the ADTENZ app all stay in sync.",
    features: [
      { t: "RFID card attendance", d: "Students tap their ID card; attendance is recorded instantly." },
      { t: "Admin & teacher dashboard", d: "The whole school at a glance, live." },
      { t: "Fee management", d: "Track fees collected and what’s still due." },
      { t: "Students, classes & records", d: "Every record and report in one place." },
      { t: "ADTENZ app", d: "School information and updates on mobile." },
    ],
    illustrative: true,
  },
  {
    id: "social",
    name: "Social Media",
    sub: "Reels · Events · Posts · Branding",
    Icon: Megaphone,
    eyebrow: "Social media management",
    title: "Your school’s story, told every week.",
    desc: "We plan, create and publish content that shows parents what makes your school special — from annual days and sports meets to everyday classroom moments.",
    features: [
      { t: "Reels & short videos", d: "Engaging vertical videos for Instagram and Facebook." },
      { t: "Event coverage", d: "Photos and videos from functions, sports and celebrations." },
      { t: "Regular posts", d: "A consistent calendar of announcements and highlights." },
      { t: "Branding", d: "A recognisable look across every post and platform." },
    ],
    illustrative: true,
  },
];

/* ─────────────── Visuals ─────────────── */

const SITES = [
  { src: "/work/heritage.jpg", alt: "The Heritage School website" },
  { src: "/work/littlebuds.jpg", alt: "Little Buds Public School website" },
  { src: "/work/pioneer.jpg", alt: "Pioneer Institute of Learning website" },
];

function useCycle(n: number, ms: number) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), ms);
    return () => clearInterval(t);
  }, [n, ms, reduce]);
  return i;
}

function WebsitesVisual() {
  const front = useCycle(SITES.length, 3200);
  return (
    <div className="ssv ssv-web">
      {SITES.map((s, i) => {
        const pos = (i - front + SITES.length) % SITES.length; // 0 = front
        return (
          <motion.div
            key={s.src}
            className="ssv-site"
            animate={{ x: `${pos * 7}%`, y: `${-pos * 9}%`, scale: 1 - pos * 0.08, opacity: pos === 2 ? 0.55 : 1, zIndex: 3 - pos }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="wk-browser">
              <div className="wk-bar" aria-hidden="true"><i /><i /><i /><span className="wk-url" /></div>
              <div className="wk-screen"><Image src={s.src} alt={s.alt} fill sizes="560px" style={{ objectFit: "cover", objectPosition: "50% 0" }} /></div>
            </div>
          </motion.div>
        );
      })}
      {["Admissions", "Events & news", "Gallery"].map((c, i) => (
        <motion.span
          key={c}
          className={`ssv-float f${i}`}
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.4 + i * 0.12 }}
        >
          <i /> {c}
        </motion.span>
      ))}
    </div>
  );
}

const NAV = [
  { Icon: LayoutDashboard, t: "Dashboard" },
  { Icon: Users, t: "Students" },
  { Icon: Calendar, t: "Attendance" },
  { Icon: Wallet, t: "Fees" },
  { Icon: BarChart3, t: "Reports" },
];

export function SoftwareVisual() {
  const on = useCycle(NAV.length, 1800);
  return (
    <div className="ssv ssv-dash">
      <div className="dash">
        <aside className="dash-side">
          <span className="dash-logo" />
          {NAV.map(({ Icon, t }, i) => (
            <span key={t} className={`dash-nav${i === on ? " on" : ""}`}>
              {i === on && <motion.span layoutId="dash-nav" className="dash-nav-bg" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <Icon size={14} /> <em>{t}</em>
            </span>
          ))}
        </aside>
        <div className="dash-main">
          <div className="dash-top"><span className="sk w40" /><span className="dash-av" /></div>
          <div className="dash-kpis">
            {[{ Icon: Users, t: "Students" }, { Icon: Calendar, t: "Attendance" }, { Icon: Wallet, t: "Fees" }].map(({ Icon, t }, i) => (
              <motion.div key={t} className="dash-kpi" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.1, duration: 0.5, ease: EASE }}>
                <span className="dash-kpi-ic"><Icon size={13} /></span>
                <small>{t}</small>
                <motion.span className="sk bar" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.4 + i * 0.1, duration: 0.8, ease: EASE }} />
              </motion.div>
            ))}
          </div>
          <div className="dash-row">
            <div className="dash-card">
              <small>Attendance</small>
              <svg viewBox="0 0 42 42" className="donut">
                <circle cx="21" cy="21" r="15.9" className="track" />
                <motion.circle cx="21" cy="21" r="15.9" className="val" initial={{ pathLength: 0 }} animate={{ pathLength: 0.82 }} transition={{ duration: 1.4, ease: EASE, delay: 0.5 }} />
              </svg>
            </div>
            <div className="dash-card grow">
              <small>Fees collected</small>
              <div className="bars">
                {[45, 62, 38, 74, 58, 86, 70].map((h, i) => (
                  <motion.span key={i} style={{ height: `${h}%` }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.5 + i * 0.07, duration: 0.6, ease: EASE }} />
                ))}
              </div>
            </div>
          </div>
          <div className="dash-table">
            {["Paid", "Due", "Paid", "Paid"].map((st, i) => (
              <motion.div key={i} className="dash-tr" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 + i * 0.08 }}>
                <span className="dash-av sm" /><span className="sk w30" /><span className="sk w20" />
                <em className={st === "Paid" ? "ok" : "due"}>{st}</em>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const STUDENTS = ["Class 6 · Student", "Class 8 · Student", "Class 5 · Student", "Class 10 · Student"];

export function AdtenzVisual() {
  const tap = useCycle(STUDENTS.length, 2600);
  return (
    <div className="ssv ssv-adtenz">
      {/* admin dashboard */}
      <motion.div className="az-dash" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: EASE }}>
        <div className="az-dash-head"><span className="az-dash-dot" /> Live attendance <em>Today</em></div>
        <div className="az-dash-list">
          {STUDENTS.map((s, i) => {
            const marked = i <= tap;
            return (
              <div key={s} className={`az-row${i === tap ? " new" : ""}`}>
                <span className="az-av">{s.split(" ")[1]}</span>
                <span className="az-row-t">{s}</span>
                <AnimatePresence>
                  {marked && (
                    <motion.span className="az-tick" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}>
                      <Check size={11} strokeWidth={3.2} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
        <div className="az-dash-bar"><motion.span animate={{ scaleX: (tap + 1) / STUDENTS.length }} transition={{ duration: 0.6, ease: EASE }} /></div>
      </motion.div>

      {/* RFID tap */}
      <div className="az-tap">
        <div className="az-tap-reader">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 7.5a6 6 0 0 1 0 9" /><path d="M12 5a9.5 9.5 0 0 1 0 14" /><path d="M15.5 2.5a13 13 0 0 1 0 19" /></svg>
        </div>
        <motion.div key={`card-${tap}`} className="az-tap-card" initial={{ x: 46, y: 30, rotate: -14, opacity: 0 }} animate={{ x: [46, 0, 0, 10], y: [30, 0, 0, 6], rotate: [-14, -6, -6, -10], opacity: [0, 1, 1, 0.9] }} transition={{ duration: 1.6, times: [0, 0.35, 0.7, 1], ease: EASE }}>
          <CreditCard size={16} /> <b>ADTENZ</b>
        </motion.div>
        <motion.span key={`ring-${tap}`} className="az-tap-ring" initial={{ scale: 0.4, opacity: 0.6 }} animate={{ scale: 2.2, opacity: 0 }} transition={{ duration: 1.1, delay: 0.5, ease: EASE }} />
      </div>

      {/* phone app */}
      <motion.div className="az-phone" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}>
        <div className="az-phone-scr">
          <div className="az-app-head"><b>ADTENZ</b><Bell size={13} /></div>
          <AnimatePresence mode="popLayout">
            <motion.div key={tap} className="az-notif" initial={{ opacity: 0, y: -18, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 320, damping: 24, delay: 0.55 }}>
              <span className="az-notif-ic"><Check size={12} strokeWidth={3} /></span>
              <span><b>Attendance marked</b><small>{STUDENTS[tap]}</small></span>
            </motion.div>
          </AnimatePresence>
          <div className="az-cal">
            {Array.from({ length: 21 }).map((_, i) => <i key={i} className={i % 7 === 6 ? "off" : i < 15 ? "on" : ""} />)}
          </div>
          <span className="sk w60" /><span className="sk w40" />
        </div>
      </motion.div>
    </div>
  );
}

function SocialVisual() {
  const post = useCycle(6, 900);
  return (
    <div className="ssv ssv-social">
      {/* reel */}
      <motion.div className="sm-phone" initial={{ opacity: 0, y: 40, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: -4 }} transition={{ duration: 0.7, ease: EASE }}>
        <div className="sm-reel">
          <div className="sm-reel-prog"><span /></div>
          <span className="sm-reel-play"><Play size={18} fill="#fff" strokeWidth={0} /></span>
          <div className="sm-reel-side">
            <span className="heart"><Heart size={15} fill="#fff" strokeWidth={0} /></span>
            <span /><span />
          </div>
          <div className="sm-reel-cap"><b>Annual Day highlights</b><span className="sk light w60" /></div>
        </div>
      </motion.div>

      {/* posts grid */}
      <motion.div className="sm-grid" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}>
        <div className="sm-grid-head"><span className="sm-av" /><span className="sk w40" /></div>
        <div className="sm-tiles">
          {[ImageIcon, Camera, Megaphone, Calendar, Sparkles, Play].map((Icon, i) => (
            <span key={i} className={`sm-tile t${i}${i === post ? " pop" : ""}`}><Icon size={16} /></span>
          ))}
        </div>
      </motion.div>

      {/* event coverage */}
      <motion.div className="sm-event" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.3 }}>
        <span className="sm-rec"><i /> REC</span>
        <Camera size={18} />
        <b>Event coverage</b>
        <small>Sports day · Annual function</small>
      </motion.div>

      {/* brand kit */}
      <motion.div className="sm-brand" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.45 }}>
        <span className="aa">Aa</span>
        <span className="sw s1" /><span className="sw s2" /><span className="sw s3" />
        <small>Brand kit</small>
      </motion.div>
    </div>
  );
}

/* ADTENZ includes the school software: its visual has its own mini-slider */
const ADTENZ_MODES = [
  { id: "attendance", label: "Attendance & app", View: AdtenzVisual },
  { id: "dashboard", label: "Dashboard & fees", View: SoftwareVisual },
];

function AdtenzSuite() {
  const [mode, setMode] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => setMode((m) => (m + 1) % ADTENZ_MODES.length), 6500);
    return () => clearTimeout(t);
  }, [mode, reduce]);
  const { View } = ADTENZ_MODES[mode];
  return (
    <div className="az-suite">
      <div className="az-modes" role="tablist" aria-label="ADTENZ views">
        {ADTENZ_MODES.map((m, i) => (
          <button key={m.id} type="button" role="tab" aria-selected={i === mode} className={i === mode ? "on" : ""} onClick={() => setMode(i)}>
            {i === mode && <motion.span layoutId="az-mode" className="az-mode-bg" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="lbl">{m.label}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          className="az-suite-view"
          initial={{ opacity: 0, scale: 0.96, filter: "blur(6px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 1.02, filter: "blur(4px)" }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <View />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const VISUALS: Record<SolutionId, () => React.ReactElement> = {
  websites: WebsitesVisual,
  adtenz: AdtenzSuite,
  social: SocialVisual,
};

/* ─────────────── Section ─────────────── */

const AUTO_MS = 9000;
const PROMPT = "Show me how ADTS helps schools with ";

/* the prompt line types the chosen solution's name, like an assistant query */
function PromptLine({ name }: { name: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= name.length) return;
    const t = setTimeout(() => setN((x) => x + 1), 45 + Math.random() * 40);
    return () => clearTimeout(t);
  }, [n, name]);
  return (
    <span className="ss2-q">
      <span className="ss2-q-base">{PROMPT}</span>
      <b>{name.slice(0, n)}</b>
      <span className="caret" />
    </span>
  );
}

/* one "generated" answer: a short thinking state, then the content streams in */
function Response({ sol }: { sol: (typeof SOLUTIONS)[number] }) {
  const [thinking, setThinking] = useState(true);
  useEffect(() => { const t = setTimeout(() => setThinking(false), 700); return () => clearTimeout(t); }, []);
  const Visual = VISUALS[sol.id];
  const words = sol.desc.split(" ");
  const titleWords = sol.title.split(" ");

  return (
    <div className="ss2-resp">
      <div className="ss2-copy">
        <div className="ss2-who">
          <span className="mark-tile xs" aria-hidden="true"><AdtsMark size={16} /></span>
          <b>ADTS</b>
          <span className="ss2-who-tag">{thinking ? "Preparing overview" : "Solution overview"}</span>
          {thinking && <span className="ss2-dots" aria-hidden="true"><i /><i /><i /></span>}
        </div>

        {thinking ? (
          <div className="ss2-skel" aria-hidden="true">
            <span className="w70" /><span className="w90" /><span className="w80" /><span className="w60" />
          </div>
        ) : (
          <>
            <p className="ss-eyebrow">{sol.eyebrow}</p>
            <h3 className="ss2-title" aria-label={sol.title}>
              {titleWords.map((w, i) => (
                <motion.span key={i} aria-hidden="true" initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.45, ease: EASE, delay: i * 0.05 }}>
                  {w}{" "}
                </motion.span>
              ))}
            </h3>
            <p className="ss-desc" aria-label={sol.desc}>
              {words.map((w, i) => (
                <motion.span key={i} aria-hidden="true" initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.3, delay: 0.25 + i * 0.022 }}>
                  {w}{" "}
                </motion.span>
              ))}
            </p>
            <ul className="ss-features">
              {sol.features.map((f, i) => {
                const d = 0.35 + words.length * 0.022 * 0.6 + i * 0.12;
                return (
                  <motion.li key={f.t} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: d, duration: 0.45, ease: EASE }}>
                    <motion.span className="ss-check" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 22, delay: d + 0.08 }}>
                      <Check size={12} strokeWidth={3.2} />
                    </motion.span>
                    <span><b>{f.t}</b><small>{f.d}</small></span>
                  </motion.li>
                );
              })}
            </ul>
            <motion.div className="ss-actions" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + words.length * 0.022 * 0.6 + sol.features.length * 0.12, duration: 0.45, ease: EASE }}>
              <Link href="/contact" className="btn btn-primary">Discuss this for your school <ArrowRight className="arrow" size={17} strokeWidth={2.4} /></Link>
              {sol.id === "websites" && <Link href="/portfolio" className="wk-link">See school websites <ArrowRight size={15} strokeWidth={2.4} /></Link>}
            </motion.div>
          </>
        )}
      </div>

      <motion.div
        className={`ss-visual${thinking ? " is-thinking" : ""}`}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        {sol.illustrative && !thinking && <span className="ss-illus">Illustrative preview</span>}
        {thinking ? <span className="ss2-scan" aria-hidden="true" /> : <Visual />}
      </motion.div>
    </div>
  );
}

export default function SchoolSolutions() {
  const [active, setActive] = useState(1); // open on the featured product
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const shellRef = useRef<HTMLDivElement>(null);
  const inView = useInView(shellRef, { margin: "-20% 0px -20% 0px" });
  const progress = useMotionValue(0);
  const progressX = useTransform(progress, (v) => `scaleX(${v})`);

  useEffect(() => {
    if (reduce || paused || !inView) return;
    const ctrl = animate(progress, 1, {
      duration: (AUTO_MS * (1 - progress.get())) / 1000,
      ease: "linear",
      onComplete: () => { progress.set(0); setActive((a) => (a + 1) % SOLUTIONS.length); },
    });
    return () => ctrl.stop();
  }, [active, paused, reduce, inView, progress]);

  const select = (i: number) => { progress.set(0); setActive(i); };
  const sol = SOLUTIONS[active];

  return (
    <section id="schools" className="ss" aria-labelledby="ss-title">
      <motion.div
        className="ss-head"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <p className="kicker"><i />Digital solutions for schools<i /></p>
        <h2 id="ss-title" className="ss-title">Everything your school needs, <span>online.</span></h2>
        <p className="work-sub">
          Websites that welcome parents, software that runs the school, and content that tells its story — pick one
          and see how it works.
        </p>
      </motion.div>

      <motion.div
        ref={shellRef}
        className="ss2"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: EASE }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        {/* prompt bar — stands on its own */}
        <div className="ss2-prompt-wrap">
        <span className="ss2-prompt-glow" aria-hidden="true" />
        <div className="ss2-prompt">
          <span className="mark-tile" aria-hidden="true"><AdtsMark size={24} animated /></span>
          <PromptLine key={sol.id} name={sol.name} />
          <button type="button" className="ss2-next" onClick={() => select((active + 1) % SOLUTIONS.length)} aria-label="Next solution">
            <ArrowRight size={18} strokeWidth={2.4} />
          </button>
        </div>
        </div>

        <span className="ss2-beam" aria-hidden="true"><i /></span>

        {/* 3-way slider */}
        <div className="ss2-slider" role="tablist" aria-label="School solutions">
          {SOLUTIONS.map((s, i) => {
            const on = i === active;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                id={`ss-tab-${s.id}`}
                aria-selected={on}
                aria-controls="ss-panel"
                className={`ss2-opt${on ? " on" : ""}${s.featured ? " featured" : ""}`}
                onClick={() => select(i)}
              >
                {on && (
                  <motion.span layoutId="ss2-pill" className="ss2-pill" transition={{ type: "spring", stiffness: 360, damping: 32 }}>
                    <motion.span className="ss2-prog" style={{ transform: progressX }} />
                  </motion.span>
                )}
                <span className="ss2-ic"><s.Icon size={20} strokeWidth={2.1} /></span>
                <span className="ss2-txt">
                  <b>{s.name}{s.featured && <em><Sparkles size={10} /> Featured</em>}</b>
                  <small>{s.sub}</small>
                </span>
              </button>
            );
          })}
        </div>

        <span className="ss2-beam" aria-hidden="true"><i /></span>

        {/* generated answer */}
        <div id="ss-panel" role="tabpanel" aria-labelledby={`ss-tab-${sol.id}`} className={`ss2-panel${sol.featured ? " featured" : ""}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={sol.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <Response sol={sol} />
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}
