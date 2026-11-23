"use client";

import Hero3D from "@/components/motion/Hero3D";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowRight,
  AudioLines,
  BadgeCheck,
  Bell,
  Check,
  Code2,
  CreditCard,
  Globe,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  MapPin,
  Smartphone,
  Sparkles,
  Users,
} from "lucide-react";
import AdtsMark from "@/components/brand/AdtsMark";
import { CHINAR, ChinarLeaf, Khatamband, Shikara } from "./KashmirArt";

const EASE = [0.16, 1, 0.3, 1] as const;
const LEAF_COLORS = ["#C8553D", "#D9772F", "#B8432F", "#E09A3A", "#A63A2C"];

/* ───────────────────────── Hero: the valley ───────────────────────── */

const H1A = "Driving Digital Transformation Through";
const H1B = "Innovation & Scalable Tech.";

function Words({ text, delay, className }: { text: string; delay: number; className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      {text.split(" ").map((w, i) => (
        <span key={i} className="ab-wm">
          <motion.span initial={{ y: "110%", rotate: 3 }} animate={{ y: "0%", rotate: 0 }} transition={{ duration: 0.9, ease: EASE, delay: delay + i * 0.06 }}>
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function FallingLeaves({ count = 12 }: { count?: number }) {
  return (
    <div className="ab-leaves" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="ab-leaf"
          style={{
            left: `${(i * 37 + 7) % 100}%`,
            animationDelay: `${(i * 1.7) % 11}s`,
            animationDuration: `${11 + (i % 5) * 2.2}s`,
            ["--sway" as string]: `${(i % 2 ? 1 : -1) * (40 + (i % 4) * 18)}px`,
            ["--spin" as string]: `${(i % 2 ? 1 : -1) * (280 + (i % 3) * 120)}deg`,
          }}
        >
          <ChinarLeaf size={16 + (i % 4) * 7} color={LEAF_COLORS[i % LEAF_COLORS.length]} />
        </span>
      ))}
    </div>
  );
}

export function Valley({ parallax = true }: { parallax?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const k = parallax ? 1 : 0;
  const far = useTransform(scrollYProgress, [0, 1], [0, 40 * k]);
  const mid = useTransform(scrollYProgress, [0, 1], [0, 80 * k]);
  const near = useTransform(scrollYProgress, [0, 1], [0, 130 * k]);
  const sun = useTransform(scrollYProgress, [0, 1], [0, 160 * k]);

  return (
    <div ref={ref} className="ab-valley" aria-hidden="true">
      <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" className="ab-valley-svg">
        <defs>
          <linearGradient id="abFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B9C8F2" /><stop offset="1" stopColor="#DCE4F8" /></linearGradient>
          <linearGradient id="abMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5D7BD6" /><stop offset="1" stopColor="#8EA5E6" /></linearGradient>
          <linearGradient id="abNear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1A3591" /><stop offset="1" stopColor="#132976" /></linearGradient>
          <linearGradient id="abLake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#EEF2FC" /><stop offset="1" stopColor="#fff" /></linearGradient>
          <radialGradient id="abSun"><stop offset="0" stopColor="#FFE7C2" /><stop offset=".6" stopColor="#FFD7A0" stopOpacity=".6" /><stop offset="1" stopColor="#FFD7A0" stopOpacity="0" /></radialGradient>
        </defs>
        <motion.g style={{ y: sun }}><circle cx="1080" cy="150" r="120" fill="url(#abSun)" /><circle cx="1080" cy="150" r="44" fill="#FFE2B8" /></motion.g>
        <motion.g style={{ y: far }}>
          <path d="M0 250 L120 190 L210 220 L330 140 L420 200 L540 120 L640 190 L760 110 L860 180 L980 130 L1100 200 L1210 150 L1320 210 L1440 170 V420 H0Z" fill="url(#abFar)" />
          <path d="M300 160 L330 140 L360 162 M512 138 L540 120 L568 140 M732 128 L760 110 L790 130 M955 146 L980 130 L1006 148 M1186 166 L1210 150 L1236 168" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </motion.g>
        <motion.g style={{ y: mid }}>
          <path d="M0 300 L90 250 L200 280 L300 220 L420 270 L520 230 L650 285 L780 240 L900 280 L1030 225 L1150 275 L1280 240 L1440 280 V420 H0Z" fill="url(#abMid)" opacity=".9" />
        </motion.g>
        <motion.g style={{ y: near }}>
          <path d="M0 330 C 120 300 220 320 320 300 C 420 280 520 320 640 310 C 760 300 860 325 980 305 C 1100 288 1240 320 1440 300 V420 H0Z" fill="url(#abNear)" />
          {/* chinar trees on the shore */}
          {[160, 210, 1230, 1290].map((x, i) => (
            <g key={x} transform={`translate(${x} ${300 + (i % 2) * 8})`}>
              <rect x="-3" y="-4" width="6" height="22" fill="#0F2263" />
              <circle cx="0" cy="-18" r={22 - (i % 2) * 4} fill="#B8432F" />
              <circle cx="-14" cy="-8" r={14} fill="#C8553D" />
              <circle cx="14" cy="-10" r={15} fill="#A63A2C" />
            </g>
          ))}
        </motion.g>
        <rect x="0" y="345" width="1440" height="80" fill="url(#abLake)" />
        {[362, 378, 394, 410].map((y, i) => (
          <path key={y} className={`ab-ripple r${i}`} d={`M${60 + i * 90} ${y} H${520 + i * 60} M${700 - i * 40} ${y} H${1100 + i * 30} M${1180} ${y} H${1400 - i * 20}`} stroke="#9DB3F2" strokeWidth="2" strokeLinecap="round" strokeDasharray="40 26" opacity=".55" />
        ))}
      </svg>
      <div className="ab-shikara"><Shikara /><span className="ab-wake" /></div>
    </div>
  );
}

function Hero() {
  return (
    <header className="ab-hero">
      <Hero3D side="left" />
      <FallingLeaves />
      <div className="ab-hero-copy">
        <motion.span className="ab-badge" initial={{ opacity: 0, y: 12, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}>
          <BadgeCheck size={15} strokeWidth={2.2} /> Government-recognised startup <i /> <MapPin size={14} strokeWidth={2.2} /> Kashmir
        </motion.span>
        <h1 className="ab-title" aria-label={`${H1A} ${H1B}`}>
          <Words text={H1A} delay={0.25} className="l1" />
          <Words text={H1B} delay={0.55} className="l2" />
        </h1>
        <motion.p className="ab-lead" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.95 }}>
          We are a team of engineers and creators dedicated to turning visionary ideas into high-quality, world-class products.
        </motion.p>
      </div>
      <Valley />
    </header>
  );
}

/* ───────────────────────── Who we are ───────────────────────── */

const FACTS = [
  { Icon: BadgeCheck, t: "Government-recognised", d: "A recognised startup, based in Kashmir." },
  { Icon: Users, t: "Engineers & creators", d: "Technical depth with clean, professional design." },
  { Icon: Sparkles, t: "Our own products", d: "ADTENZ and the Kashmiri Marsiya App." },
  { Icon: GraduationCap, t: "Focused on schools", d: "Websites, ERP and social media for schools." },
];

function WhoWeAre() {
  return (
    <section className="ab-who">
      <div className="ab-who-in">
        <motion.div className="ab-who-copy" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.7, ease: EASE }}>
          <p className="kicker"><i />Who we are<i /></p>
          <h2 className="sec-title">From Kashmir, <span>for the world.</span></h2>
          <p className="ab-p">
            At ADTS Technologies, we are a <b>government recognised startup based in Kashmir</b>. We are a team of engineers and creators
            dedicated to turning visionary ideas into high-quality, world-class products.
          </p>
          <p className="ab-p">
            By combining strong technical building blocks with clean, professional design, we create the digital solutions that help
            businesses succeed and grow over time.
          </p>
        </motion.div>
        <motion.div className="ab-facts" initial="h" whileInView="s" viewport={{ once: true, margin: "-80px" }} variants={{ s: { transition: { staggerChildren: 0.1 } }, h: {} }}>
          {FACTS.map(({ Icon, t, d }, i) => (
            <motion.div key={t} className="ab-fact" variants={{ h: { opacity: 0, y: 26, rotateX: 20 }, s: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.7, ease: EASE } } }} style={{ transformPerspective: 900 }}>
              <span className="ab-fact-ic"><Icon size={19} strokeWidth={1.9} /></span>
              <b>{t}</b>
              <p>{d}</p>
              <ChinarLeaf className="ab-fact-leaf" size={70} color={LEAF_COLORS[i % LEAF_COLORS.length]} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ───────────────────────── Film ───────────────────────── */

function Film() {
  const ref = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [mobile, setMobile] = useState<boolean | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useSpring(useTransform(scrollYProgress, [0, 1], [0.82, 1]), { stiffness: 120, damping: 26 });
  const rot = useTransform(scrollYProgress, [0, 1], [10, 0]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const set = () => setMobile(mq.matches);
    set(); mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (reduce) { v.pause(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [reduce, mobile]);

  const src = mobile ? "/videos/about-film-mobile.mp4" : "/videos/about-film.mp4";
  const poster = mobile ? "/videos/about-film-mobile-poster.jpg" : "/videos/about-film-poster.jpg";

  return (
    <section className="ab-film">
      <motion.div className="sec-head" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6, ease: EASE }}>
        <p className="kicker"><i />Our work, in motion<i /></p>
        <h2 className="sec-title">Websites, apps &amp; software <span>we&rsquo;ve built.</span></h2>
      </motion.div>
      <div ref={ref} className="ab-film-stage">
        <motion.div className="ab-film-frame" style={{ scale, rotateX: rot, transformPerspective: 1600 }}>
          <span className="ab-film-corner tl"><ChinarLeaf size={44} color="#C8553D" /></span>
          <span className="ab-film-corner br"><ChinarLeaf size={38} color="#D9772F" /></span>
          {mobile !== null && (
            <video key={src} ref={vid} src={src} poster={poster} muted loop playsInline autoPlay={!reduce} preload="metadata" aria-label="A showreel of websites, apps and software built by ADTS Technologies" />
          )}
        </motion.div>
      </div>
    </section>
  );
}

/* ───────────────────────── Neural Core · Asset Strategy ───────────────────────── */

const NODES = [
  { Icon: Globe, t: "Web" },
  { Icon: Smartphone, t: "Apps" },
  { Icon: Code2, t: "Software" },
  { Icon: GraduationCap, t: "ADTENZ" },
  { Icon: AudioLines, t: "Marsiya" },
  { Icon: LayoutDashboard, t: "ERP" },
];

function NeuralCore() {
  const R = 168;
  return (
    <div className="nc" aria-hidden="true">
      <span className="nc-ring r1" /><span className="nc-ring r2" /><span className="nc-ring r3" />
      <div className="nc-orbit">
        <svg className="nc-lines" viewBox="-220 -220 440 440">
          {NODES.map((_, i) => {
            const a = (i / NODES.length) * Math.PI * 2 - Math.PI / 2;
            const x = Math.cos(a) * R, y = Math.sin(a) * R;
            return (
              <g key={i}>
                <line x1="0" y1="0" x2={x} y2={y} stroke="rgba(157,179,242,.35)" strokeWidth="1.5" />
                <circle r="4" fill="#9DB3F2" className="nc-pulse" style={{ ["--x" as string]: `${x}px`, ["--y" as string]: `${y}px`, animationDelay: `${i * 0.45}s` }} />
              </g>
            );
          })}
        </svg>
        {NODES.map(({ Icon, t }, i) => {
          const a = (i / NODES.length) * 360;
          return (
            <span key={t} className="nc-node" style={{ transform: `rotate(${a}deg) translateY(-${R}px) rotate(${-a}deg)` }}>
              <span className="nc-node-in"><Icon size={17} strokeWidth={1.9} /><small>{t}</small></span>
            </span>
          );
        })}
      </div>
      <div className="nc-core"><AdtsMark size={58} tone="white" animated /></div>
    </div>
  );
}

function AssetStrategy() {
  return (
    <section className="ab-asset">
      <Khatamband id="kb-asset" color="rgba(157,179,242,.10)" size={72} />
      <div className="ab-asset-in">
        <motion.div className="ab-asset-copy" initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.8, ease: EASE }}>
          <p className="ab-tags"><span>Neural Core</span><span>Asset Strategy</span></p>
          <h2 className="ab-asset-title">Software is an Asset,<br /><span>not an overhead.</span></h2>
          <p className="ab-asset-p">
            We provide a full range of digital solutions, including custom Website development, Mobile App development, and high-performance
            Software engineering. Beyond helping our clients, we are the innovators behind proprietary platforms like <b>ADTENZ</b>, our flagship
            school management system, and the <b>Kashmiri Marsiya App</b>, a dedicated platform for cultural preservation.
          </p>
          <motion.p className="ab-quote" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}>
            <span className="ab-quote-bar" />
            Every line of code we write is a long-term investment in your growth and scalability.
          </motion.p>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.85 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 1, ease: EASE, delay: 0.1 }}>
          <NeuralCore />
        </motion.div>
      </div>
    </section>
  );
}

/* ───────────────────────── Schools focus ───────────────────────── */

const SCHOOL_LOGOS = [
  { src: "/logos/heritagelogo.png", alt: "The Heritage School", scale: 1.3 },
  { src: "/logos/pilogo.png", alt: "Pioneer Institute of Learning", scale: 1.25 },
  { src: "/logos/logolbps.png", alt: "Little Buds Public School" },
  { src: "/logos/logojtz.png", alt: "Jamiatuz Zahra", scale: 1.25 },
  { src: "/logos/dmlogo.png", alt: "Dreamers Institute", scale: 1.25 },
];

const SCHOOL_OFFERS = [
  { Icon: Globe, t: "School websites", d: "Admissions, notices, events and galleries parents can find in seconds.", href: "/services#schools" },
  { Icon: Megaphone, t: "Social media for schools", d: "Reels, event coverage and posts that show what makes your school special.", href: "/services#schools" },
  { Icon: Smartphone, t: "Apps for school communities", d: "Updates and information for parents, right on their phones.", href: "/services" },
];

const RFID_STUDENTS = ["Class 6", "Class 8", "Class 10"];

function RfidMini() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return;
    const t = setTimeout(() => setN((x) => (x + 1) % (RFID_STUDENTS.length + 1)), 1500);
    return () => clearTimeout(t);
  }, [n, inView, reduce]);
  return (
    <div ref={ref} className="rf">
      <div className="rf-reader">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 7.5a6 6 0 0 1 0 9" /><path d="M12 5a9.5 9.5 0 0 1 0 14" /><path d="M15.5 2.5a13 13 0 0 1 0 19" /></svg>
        <motion.span key={`ring-${n}`} className="rf-ring" initial={{ scale: 0.5, opacity: 0.6 }} animate={{ scale: 2, opacity: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.35 }} />
      </div>
      <motion.div key={`card-${n}`} className="rf-card" initial={{ x: 60, y: 24, rotate: -14, opacity: 0 }} animate={{ x: [60, 0, 0], y: [24, 0, 0], rotate: [-14, -6, -6], opacity: [0, 1, 1] }} transition={{ duration: 1, times: [0, 0.4, 1], ease: EASE }}>
        <CreditCard size={15} /> <b>ADTENZ</b>
      </motion.div>
      <div className="rf-list">
        {RFID_STUDENTS.map((s, i) => (
          <div key={s} className={`rf-row${i < n ? " on" : ""}`}>
            <span className="rf-av">{s.split(" ")[1]}</span>{s} · Student
            <motion.span className="rf-tick" animate={{ scale: i < n ? 1 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}><Check size={11} strokeWidth={3.2} /></motion.span>
          </div>
        ))}
      </div>
      <motion.div className="rf-toast" animate={{ opacity: n > 0 ? 1 : 0, y: n > 0 ? 0 : 10 }} transition={{ duration: 0.4, ease: EASE }}>
        <Bell size={13} /> Attendance marked
      </motion.div>
    </div>
  );
}

function Schools() {
  return (
    <section className="ab-schools">
      <Khatamband id="kb-schools" size={56} color="rgba(19,41,118,.05)" />
      <div className="ab-schools-in">
        <motion.div className="sec-head" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6, ease: EASE }}>
          <p className="kicker"><i />Our focus: schools<i /></p>
          <h2 className="sec-title">Digitalising the schools <span>of Kashmir.</span></h2>
          <p className="sec-sub">From the front gate to the parents&rsquo; phones — we help schools run smoothly, communicate clearly and present themselves with pride.</p>
        </motion.div>

        <div className="ab-sgrid">
          <motion.div className="ab-adtenz" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, ease: EASE }}>
            <div className="ab-adtenz-copy">
              <span className="pr-badge"><i /> Our flagship product</span>
              <h3>ADTENZ</h3>
              <p>Our school management system. Students tap their RFID card and attendance is marked — while the dashboard, fees, records and the ADTENZ app stay in sync.</p>
              <Link href="/products#adtenz" className="cs-read">Explore ADTENZ <span><ArrowRight size={16} strokeWidth={2.2} /></span></Link>
            </div>
            <RfidMini />
            <span className="pr-illus ab-illus">Illustrative preview</span>
          </motion.div>

          <motion.div className="ab-offers" initial="h" whileInView="s" viewport={{ once: true, margin: "-60px" }} variants={{ s: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } }, h: {} }}>
            {SCHOOL_OFFERS.map(({ Icon, t, d, href }) => (
              <motion.div key={t} variants={{ h: { opacity: 0, x: 30 }, s: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE } } }}>
                <Link href={href} className="ab-offer">
                  <span className="ab-offer-ic"><Icon size={18} strokeWidth={1.9} /></span>
                  <span className="ab-offer-t"><b>{t}</b><small>{d}</small></span>
                  <ArrowRight className="ab-offer-go" size={16} strokeWidth={2.2} />
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <div className="ab-logos">
          <p>Schools we&rsquo;ve built for</p>
          <motion.div className="ab-logo-row" initial="h" whileInView="s" viewport={{ once: true }} variants={{ s: { transition: { staggerChildren: 0.08 } }, h: {} }}>
            {SCHOOL_LOGOS.map((l) => (
              <motion.span key={l.src} className="ab-logo" variants={{ h: { opacity: 0, y: 20, scale: 0.9 }, s: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: EASE } } }}>
                <Image src={l.src} alt={l.alt} fill sizes="160px" style={{ objectFit: "contain", transform: l.scale ? `scale(${l.scale})` : undefined }} />
              </motion.span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Services & products ───────────────────────── */

const SERVICES = [
  { Icon: Code2, t: "Software Development", d: "High-performance software and ERP systems built around how you work." },
  { Icon: Globe, t: "Web Development", d: "Fast, modern, mobile-friendly websites for schools and businesses." },
  { Icon: Smartphone, t: "App Development", d: "Android and iOS apps, designed and built end to end." },
];
const PRODUCTS = [
  { Icon: GraduationCap, t: "ADTENZ", d: "Our flagship school management system with RFID attendance.", href: "/products#adtenz" },
  { Icon: AudioLines, t: "Kashmiri Marsiya App", d: "A dedicated platform for cultural preservation.", href: "/products#marsiya" },
];

function WhatWeDo() {
  return (
    <section className="ab-do">
      <div className="ab-do-in">
        <div className="ab-do-col">
          <motion.p className="kicker" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}><i />Services<i /></motion.p>
          <motion.div className="ab-do-list" initial="h" whileInView="s" viewport={{ once: true, margin: "-60px" }} variants={{ s: { transition: { staggerChildren: 0.1 } }, h: {} }}>
            {SERVICES.map(({ Icon, t, d }, i) => (
              <motion.div key={t} className="ab-do-card" variants={{ h: { opacity: 0, y: 24 }, s: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}>
                <span className="ab-do-n">0{i + 1}</span>
                <span className="ab-do-ic"><Icon size={19} strokeWidth={1.9} /></span>
                <b>{t}</b><p>{d}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
        <div className="ab-do-col">
          <motion.p className="kicker" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}><i />Products<i /></motion.p>
          <motion.div className="ab-do-list prod" initial="h" whileInView="s" viewport={{ once: true, margin: "-60px" }} variants={{ s: { transition: { staggerChildren: 0.12 } }, h: {} }}>
            {PRODUCTS.map(({ Icon, t, d, href }) => (
              <motion.div key={t} variants={{ h: { opacity: 0, y: 24 }, s: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}>
                <Link href={href} className="ab-do-card prod">
                  <span className="ab-do-ic"><Icon size={19} strokeWidth={1.9} /></span>
                  <b>{t}</b><p>{d}</p>
                  <span className="cs-read">Learn more <span><ArrowRight size={15} strokeWidth={2.2} /></span></span>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Kashmir band ───────────────────────── */

const MARQUEE = ["Websites", "Mobile Apps", "Software", "ERP", "ADTENZ", "Kashmiri Marsiya", "Social Media"];

function KashmirBand() {
  const row = [...MARQUEE, ...MARQUEE];
  return (
    <section className="ab-band" aria-label="Made in Kashmir">
      <motion.h2 className="ab-band-title" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE }}>
        Rooted in Kashmir. <span>Built for the world.</span>
      </motion.h2>
      <div className="ab-marquee" aria-hidden="true">
        <div className="ab-marquee-track">
          {[0, 1].map((k) => (
            <span key={k} className="ab-marquee-row">
              {row.map((w, i) => (
                <span key={`${k}-${i}`} className="ab-mq-item">
                  {w}
                  <svg width="22" height="22" viewBox="0 0 100 100"><path d={CHINAR} fill={LEAF_COLORS[i % LEAF_COLORS.length]} /></svg>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function About() {
  return (
    <main className="ab-page">
      <Hero />
      <WhoWeAre />
      <Film />
      <AssetStrategy />
      <Schools />
      <WhatWeDo />
      <KashmirBand />
    </main>
  );
}
