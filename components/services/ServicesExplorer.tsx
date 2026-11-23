"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  Briefcase,
  Check,
  ChevronDown,
  Code2,
  Compass,
  Globe,
  GraduationCap,
  HandHeart,
  Megaphone,
  Pencil,
  Plus,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Workflow,
  X,
} from "lucide-react";
import { BRIEF_STORAGE_KEY } from "@/components/navigation/PromptBar";
import AdtsMark from "@/components/brand/AdtsMark";
import { track } from "@/lib/analytics";
import { openAssistant } from "@/lib/assistant";

/* audience → the enquiry form's "I'm a…" value */
const AUDIENCE_LABEL: Record<string, string> = { school: "School", business: "Business", ngo: "NGO", other: "" };

const EASE = [0.16, 1, 0.3, 1] as const;

/* ───────────────────────── data ─────────────────────────
   No prices or commercial promises: every package is scoped with the client. */

type Example = { name: string; img: string };
type Package = {
  id: string;
  name: string;
  short: string;
  Icon: typeof Globe;
  features: string[];
  detail: string;
  examples?: Example[];
  featured?: boolean;
};
type AudienceId = "school" | "business" | "ngo" | "other";
type Audience = {
  id: AudienceId;
  label: string;
  tag: string;
  Icon: typeof Globe;
  placeholder: string;
  demos: { text: string; pkg: string }[];
  packages: Package[];
};

const EX = {
  heritage: { name: "The Heritage School", img: "/work/heritage.jpg" },
  pioneer: { name: "Pioneer Institute of Learning", img: "/work/pioneer.jpg" },
  littlebuds: { name: "Little Buds Public School", img: "/work/littlebuds.jpg" },
  valley: { name: "Valley Decants", img: "/work/valleydecants.jpg" },
  zamzam: { name: "Zam Zam Agriserve", img: "/work/zamzam.jpg" },
  arshad: { name: "Dr Syed Arshad Abbas Memorial Trust", img: "/work/arshad.jpg" },
  mohalla: { name: "Mohalla Paatshala Foundation", img: "/work/mohalla.jpg" },
  dreamers: { name: "Dreamers Institute", img: "/work/dreamers.jpg" },
  marsiya: { name: "Kashmiri Marsiya App", img: "/work/marsiya-suite.jpg" },
} satisfies Record<string, Example>;

const AUDIENCES: Audience[] = [
  {
    id: "school",
    label: "I’m a School",
    tag: "For schools",
    Icon: GraduationCap,
    placeholder: "Tell us about your school and what you need…",
    demos: [
      { text: "We need a modern website for our school, with admissions and news.", pkg: "school-web" },
      { text: "We'd like RFID card attendance and an app for parents.", pkg: "adtenz" },
      { text: "Cover our annual day and post reels every week.", pkg: "school-social" },
    ],
    packages: [
      {
        id: "school-web",
        name: "School Website",
        short: "A website parents trust at first glance.",
        Icon: Globe,
        features: ["Admissions & enquiry pages", "Events, news & notices", "Gallery & virtual tour", "Mobile-friendly design"],
        detail: "A complete school website that presents your school with confidence and keeps parents informed — designed around admissions and day-to-day updates.",
        examples: [EX.heritage, EX.pioneer, EX.littlebuds],
      },
      {
        id: "adtenz",
        name: "ADTENZ + Mobile App",
        short: "School management with RFID attendance.",
        Icon: GraduationCap,
        featured: true,
        features: ["RFID card attendance", "Admin & teacher dashboard", "Fee management", "Students, classes & records", "ADTENZ mobile app"],
        detail: "Our own school management software. Students tap their RFID card and attendance is marked, while the dashboard, fees, records and the ADTENZ app stay in sync.",
      },
      {
        id: "school-social",
        name: "Social Media Management",
        short: "Your school’s story, told every week.",
        Icon: Megaphone,
        features: ["Reels & short videos", "Event coverage", "Regular posts", "Consistent branding"],
        detail: "We plan, create and publish content that shows parents what makes your school special — from annual days to everyday classroom moments.",
      },
    ],
  },
  {
    id: "business",
    label: "I’m a Business",
    tag: "For businesses",
    Icon: Briefcase,
    placeholder: "Tell us about your business and what you want to build…",
    demos: [
      { text: "Help us sell our products online with a proper store.", pkg: "biz-ecom" },
      { text: "We need custom software to run our day-to-day operations.", pkg: "biz-software" },
      { text: "Build an Android and iOS app for our customers.", pkg: "biz-app" },
      { text: "A professional website for our company and services.", pkg: "biz-web" },
      { text: "Run our social media and campaigns every month.", pkg: "biz-marketing" },
    ],
    packages: [
      {
        id: "biz-web",
        name: "Business Website",
        short: "A professional home for your brand.",
        Icon: Globe,
        features: ["Service & product pages", "Contact & enquiry forms", "Search-friendly structure", "Mobile-friendly design"],
        detail: "A fast, polished website that explains what you do and makes it easy for customers to get in touch.",
        examples: [EX.zamzam],
      },
      {
        id: "biz-ecom",
        name: "E-commerce Store",
        short: "Sell online with your own store.",
        Icon: ShoppingBag,
        features: ["Product catalogue", "Cart & checkout", "Order management", "Mobile-friendly storefront"],
        detail: "A custom online store built for your products and customers — like the shopping platform we built for a perfume business.",
        examples: [EX.valley],
      },
      {
        id: "biz-software",
        name: "Custom Software",
        short: "Software shaped around how you work.",
        Icon: Code2,
        features: ["Built around your workflow", "Dashboards & reports", "Staff roles & access", "Your data in one place"],
        detail: "Software designed around your processes rather than forcing your team into someone else’s — from inventory to bookings to internal tools.",
      },
      {
        id: "biz-app",
        name: "Mobile App",
        short: "Android & iOS apps for your customers.",
        Icon: Smartphone,
        features: ["Android & iOS", "Designed for your customers", "Content & accounts", "Store launch support"],
        detail: "Mobile apps planned, designed and built from first idea to launch on the app stores.",
        examples: [EX.marsiya],
      },
      {
        id: "biz-marketing",
        name: "Digital Marketing",
        short: "Content and campaigns that get noticed.",
        Icon: TrendingUp,
        features: ["Social media management", "Campaign creatives", "Reels & short videos", "Consistent brand voice"],
        detail: "Ongoing content and campaigns across your social channels, created to keep your brand visible and recognisable.",
      },
    ],
  },
  {
    id: "ngo",
    label: "I’m an NGO",
    tag: "For NGOs",
    Icon: HandHeart,
    placeholder: "Tell us about your organization and its work…",
    demos: [
      { text: "A website to share our mission, programmes and camps.", pkg: "ngo-web" },
      { text: "Videos and posts for our next awareness campaign.", pkg: "ngo-campaign" },
      { text: "A simple system to register volunteers and beneficiaries.", pkg: "ngo-custom" },
    ],
    packages: [
      {
        id: "ngo-web",
        name: "NGO Website",
        short: "Share your mission and invite support.",
        Icon: Globe,
        features: ["Mission & programme pages", "Events & camps", "Donation & support information", "Gallery & stories"],
        detail: "A website that tells your organization’s story, shows your work and makes it easy for people to support you.",
        examples: [EX.arshad, EX.mohalla, EX.dreamers],
      },
      {
        id: "ngo-campaign",
        name: "Campaign Content",
        short: "Content that spreads your message.",
        Icon: Megaphone,
        features: ["Campaign creatives", "Reels & short videos", "Event coverage", "Awareness posts"],
        detail: "Creative content for your campaigns, drives and events — designed to inform, move and mobilise your community.",
      },
      {
        id: "ngo-custom",
        name: "Custom Digital Solutions",
        short: "Tools built around your programmes.",
        Icon: Workflow,
        features: ["Volunteer & beneficiary records", "Forms & registrations", "Dashboards & reports", "Built around your work"],
        detail: "Practical digital tools that take the paperwork out of running programmes — scoped together with your team.",
      },
    ],
  },
  {
    id: "other",
    label: "Something Else",
    tag: "All services",
    Icon: Compass,
    placeholder: "Describe what you need — or pick services below…",
    demos: [
      { text: "We need a modern website for our organization.", pkg: "o-web" },
      { text: "Can you build an Android and iOS app for our community?", pkg: "o-app" },
      { text: "We need custom software to run our day-to-day operations.", pkg: "o-software" },
      { text: "Manage our Instagram and Facebook with professional content.", pkg: "o-social" },
    ],
    packages: [
      { id: "o-web", name: "Website Development", short: "Modern, responsive websites.", Icon: Globe, features: ["Custom design", "Mobile-friendly", "Search-friendly structure"], detail: "Websites for schools, businesses and organizations — designed and built around your goals.", examples: [EX.heritage, EX.valley, EX.arshad] },
      { id: "o-app", name: "Mobile Apps", short: "Android & iOS, idea to launch.", Icon: Smartphone, features: ["Android & iOS", "Designed for your users", "Store launch support"], detail: "Mobile apps planned, designed and built from first idea to launch.", examples: [EX.marsiya] },
      { id: "o-software", name: "Custom Software", short: "Built around how you work.", Icon: Code2, features: ["Your workflow", "Dashboards & reports", "Roles & access"], detail: "Software shaped around your processes, from internal tools to full management systems." },
      { id: "o-adtenz", name: "School Management (ADTENZ)", short: "RFID attendance + app.", Icon: GraduationCap, features: ["RFID card attendance", "Dashboard & fees", "ADTENZ mobile app"], detail: "Our school management software, with RFID card attendance and a companion mobile app." },
      { id: "o-ecom", name: "E-commerce", short: "Your own online store.", Icon: ShoppingBag, features: ["Product catalogue", "Cart & checkout", "Order management"], detail: "Online stores built for your products and customers.", examples: [EX.valley] },
      { id: "o-social", name: "Social Media & Content", short: "Content that tells your story.", Icon: Megaphone, features: ["Reels & videos", "Event coverage", "Regular posts"], detail: "Professional content and day-to-day social media management." },
    ],
  },
];

/* card thumbnails — real screenshots where we have a matching project, small generated visuals elsewhere */
type Mini = "dash" | "rfid" | "reel" | "campaign" | "forms" | "growth";
const THUMBS: Record<string, { img: string; pos?: string } | { mini: Mini }> = {
  "school-web": { img: "/work/heritage.jpg" },
  adtenz: { mini: "rfid" },
  "school-social": { mini: "reel" },
  "biz-web": { img: "/work/zamzam.jpg" },
  "biz-ecom": { img: "/work/valleydecants.jpg", pos: "70% 30%" },
  "biz-software": { mini: "dash" },
  "biz-app": { img: "/work/marsiya-home.jpg", pos: "50% 20%" },
  "biz-marketing": { mini: "growth" },
  "ngo-web": { img: "/work/arshad.jpg", pos: "50% 45%" },
  "ngo-campaign": { mini: "campaign" },
  "ngo-custom": { mini: "forms" },
  "o-web": { img: "/work/littlebuds.jpg" },
  "o-app": { img: "/work/marsiya-home.jpg", pos: "50% 20%" },
  "o-software": { mini: "dash" },
  "o-adtenz": { mini: "rfid" },
  "o-ecom": { img: "/work/valleydecants.jpg", pos: "70% 30%" },
  "o-social": { mini: "reel" },
};

function MiniVisual({ kind }: { kind: Mini }) {
  if (kind === "dash")
    return (
      <span className="mv mv-dash"><i className="side" /><span className="kpis"><i /><i /><i /></span>
        <span className="bars">{[40, 65, 50, 85, 70].map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${i * 0.12}s` }} />)}</span></span>
    );
  if (kind === "rfid")
    return (
      <span className="mv mv-rfid"><span className="card"><b>ADTENZ</b><i className="chip" /></span><span className="ring" /><span className="ok">✓</span></span>
    );
  if (kind === "reel")
    return (
      <span className="mv mv-reel"><span className="phone"><i className="prog" /><i className="play" /></span><span className="heart">♥</span></span>
    );
  if (kind === "campaign")
    return <span className="mv mv-camp">{Array.from({ length: 6 }).map((_, i) => <i key={i} style={{ animationDelay: `${i * 0.25}s` }} />)}</span>;
  if (kind === "forms")
    return (
      <span className="mv mv-forms">{[0, 1, 2].map((i) => <span key={i} className="row"><i className="dot" /><i className="ln" /><i className="tick" style={{ animationDelay: `${i * 0.4}s` }} /></span>)}</span>
    );
  return (
    <span className="mv mv-growth"><svg viewBox="0 0 80 50" aria-hidden="true"><path className="area" d="M4 44 L20 34 L34 38 L50 22 L64 26 L76 8 L76 48 L4 48 Z" /><path className="line" d="M4 44 L20 34 L34 38 L50 22 L64 26 L76 8" pathLength={1} /></svg></span>
  );
}

function Thumb({ p }: { p: Package }) {
  const t = THUMBS[p.id];
  return (
    <span className="pk-thumb">
      {t && "img" in t ? (
        <Image src={t.img} alt="" fill sizes="96px" style={{ objectFit: "cover", objectPosition: t.pos ?? "50% 0" }} />
      ) : t ? (
        <MiniVisual kind={t.mini} />
      ) : null}
      <span className="pk-badge"><p.Icon size={12} strokeWidth={2.4} /></span>
    </span>
  );
}

const ALL_PACKAGES = AUDIENCES.flatMap((a) => a.packages);
const pkgName = (id: string) => ALL_PACKAGES.find((p) => p.id === id)?.name ?? id;

/* realistic typing: variable speed, a pause, then the line dissolves */
function useDemo(active: boolean, demos: Audience["demos"]) {
  const [raw, setState] = useState({ i: 0, n: 0, phase: "type" as "type" | "hold" | "clear", src: demos });
  // a new audience restarts the demo from its first example
  const state = useMemo(() => (raw.src === demos ? raw : { i: 0, n: 0, phase: "type" as const, src: demos }), [raw, demos]);
  useEffect(() => {
    if (!active) return;
    const { i, n, phase } = state;
    const text = demos[i % demos.length].text;
    let delay: number;
    let next: typeof state;
    if (phase === "type") {
      if (n < text.length) {
        const ch = text[n];
        delay = ch === "," || ch === "." ? 220 : ch === " " ? 70 : 32 + Math.random() * 45;
        next = { i, n: n + 1, phase, src: demos };
      } else { delay = 1900; next = { i, n, phase: "hold", src: demos }; }
    } else if (phase === "hold") { delay = 450; next = { i, n, phase: "clear", src: demos }; }
    else { delay = 350; next = { i: (i + 1) % demos.length, n: 0, phase: "type", src: demos }; }
    const t = setTimeout(() => setState(next), delay);
    return () => clearTimeout(t);
  }, [active, state, demos]);
  const d = demos[state.i % demos.length];
  return {
    text: d.text.slice(0, state.n),
    pkg: state.n > d.text.length * 0.45 ? d.pkg : null,
    clearing: state.phase === "clear",
    key: state.i,
  };
}

/* ─── the thin thread that carries the eye down from the portfolio ─── */
function Thread() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end 55%"] });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const dot = useTransform(scrollYProgress, [0.85, 1], [0, 1]);
  return (
    <div ref={ref} className="sv-thread" aria-hidden="true">
      <motion.span className="sv-thread-line" style={{ scaleY }} />
      <motion.span className="sv-thread-dot" style={{ scale: dot, opacity: dot }} />
    </div>
  );
}

/* words that rise one after another from behind a mask when the heading comes into view */
function RiseWords({ words, from = 0 }: { words: string[]; from?: number }) {
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="sv-w" aria-hidden="true">
            <motion.span
              initial={{ y: "110%", rotate: 5, opacity: 0, filter: "blur(12px)" }}
              whileInView={{ y: "0%", rotate: 0, opacity: 1, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.95, ease: EASE, delay: 0.1 + (from + i) * 0.07 }}
            >
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </>
  );
}

/* ─── one package card (expands into a detailed preview) ─── */
function PackageCard({
  p, index, open, added, lit, onPreview, onEnquire,
}: {
  p: Package; index: number; open: boolean; added: boolean; lit: boolean;
  onPreview: () => void; onEnquire: () => void;
}) {
  return (
    <motion.article
      layout
      className={`pk${open ? " open" : ""}${added ? " added" : ""}${lit && !added ? " lit" : ""}${p.featured ? " featured" : ""}`}
      style={{ "--i": index } as React.CSSProperties}
      initial={{ opacity: 0, y: 26, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.97, transition: { duration: 0.2 } }}
      transition={{ layout: { type: "spring", stiffness: 260, damping: 30 }, duration: 0.5, ease: EASE, delay: index * 0.07 }}
    >
      <span className="pk-num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      <span className="pk-ring" aria-hidden="true" />
      <motion.div layout="position" className="pk-head">
        <Thumb p={p} />
        <div className="pk-title">
          <b>{p.name}{p.featured && <em>Our product</em>}</b>
          <small>{p.short}</small>
        </div>
      </motion.div>

      <motion.ul layout="position" className="pk-feat">
        {p.features.map((f) => (
          <li key={f}><Check size={13} strokeWidth={3} /> {f}</li>
        ))}
      </motion.ul>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="pk-more"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <p className="pk-detail">{p.detail}</p>
            {p.examples && (
              <div className="pk-ex">
                <span className="pk-ex-label">Examples of our work</span>
                <div className="pk-ex-row">
                  {p.examples.map((e, i) => (
                    <motion.div key={e.name} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08, duration: 0.45, ease: EASE }}>
                      <Link href="/portfolio" className="pk-ex-card">
                        <span className="pk-ex-img"><Image src={e.img} alt={`${e.name} — project screenshot`} fill sizes="240px" style={{ objectFit: "cover", objectPosition: "50% 0" }} /></span>
                        <span className="pk-ex-name">{e.name}</span>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
            <p className="pk-scope">Every package is scoped with you — tell us what you need and we&rsquo;ll shape it together.</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div layout="position" className="pk-foot">
        <button type="button" className="pk-preview" onClick={onPreview} aria-expanded={open}>
          {open ? "Hide preview" : "Preview"} <ChevronDown size={15} strokeWidth={2.4} className={open ? "up" : ""} />
        </button>
        <button type="button" className={`pk-enq${added ? " on" : ""}`} onClick={onEnquire} aria-pressed={added}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={added ? "a" : "b"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              {added ? <><Check size={15} strokeWidth={3} /> Added to enquiry</> : <><Plus size={15} strokeWidth={2.6} /> Enquire</>}
            </motion.span>
          </AnimatePresence>
        </button>
      </motion.div>
    </motion.article>
  );
}

export default function ServicesExplorer() {
  const sectionRef = useRef<HTMLElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(composerRef, { margin: "-15% 0px -15% 0px" });

  const [aud, setAud] = useState<AudienceId>("other");
  const audience = AUDIENCES.find((a) => a.id === aud)!;
  const [text, setText] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [focused, setFocused] = useState(false);
  const [openPkg, setOpenPkg] = useState<string | null>(null);
  const [sent, setSent] = useState<null | { text: string; services: string[]; audience: string }>(null);

  const demoOn = !reduce && inView && !focused && text === "" && selected.length === 0 && !sent;
  const demo = useDemo(demoOn, audience.demos);

  // composer rises and settles as the section scrolls in
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "start 25%"] });
  const cScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.92, 1]);
  const cY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [80, 0]);
  const cTilt = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [26, 0]);
  // the package cards fan up off the floor as the grid scrolls in
  const pkRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: pkIn } = useScroll({ target: pkRef, offset: ["start end", "start 35%"] });
  const glow = useTransform(scrollYProgress, [0.4, 1], [0, 1]);

  // auto-grow textarea
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "0px";
    ta.style.height = `${Math.min(ta.scrollHeight, 220)}px`;
  }, [text]);

  const chooseAudience = (id: AudienceId) => {
    if (id !== aud) track("service_select", AUDIENCES.find((a) => a.id === id)?.label ?? id, { audience: AUDIENCE_LABEL[id] || "Something else" });
    setAud(id); setOpenPkg(null); if (sent) setSent(null);
  };
  const toggle = (id: string) => {
    if (sent) setSent(null);
    if (!selected.includes(id)) track("service_select", pkgName(id), { service: pkgName(id), audience: AUDIENCE_LABEL[aud] || undefined });
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };
  const enquire = (id: string) => {
    toggle(id);
    if (!selected.includes(id) && window.matchMedia("(max-width: 900px)").matches) {
      composerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const canSend = text.trim().length > 0 || selected.length > 0;

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!canSend) return;
    const enquiry = { text: text.trim(), services: selected, audience: audience.id === "other" ? "" : audience.tag };
    const brief = [enquiry.audience, enquiry.services.map(pkgName).join(", "), enquiry.text].filter(Boolean).join(" — ");
    try { sessionStorage.setItem(BRIEF_STORAGE_KEY, brief); } catch { /* storage unavailable */ }
    window.dispatchEvent(new CustomEvent("adts:brief", { detail: brief }));
    setSent(enquiry);
    // hand over to the shared assistant: it answers, recommends and can take the enquiry
    openAssistant({
      q: enquiry.text || `I'm interested in ${enquiry.services.map(pkgName).join(", ")}`,
      source: "services_explorer",
      services: enquiry.services.map(pkgName),
      audience: AUDIENCE_LABEL[audience.id] || undefined,
    });
  };

  const edit = () => { setSent(null); setTimeout(() => taRef.current?.focus(), 50); };
  const reset = () => { setSent(null); setText(""); setSelected([]); };

  return (
    <section ref={sectionRef} id="services" className="sv" aria-labelledby="sv-title">
      <Thread />

      <motion.div
        className="sv-head"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <p className="kicker"><i />Explore our services<i /></p>
        <h2 id="sv-title" className="sv-title" aria-label="What can we build for you?">
          <RiseWords words={["What", "can", "we"]} />{" "}
          <span><RiseWords words={["build", "for", "you?"]} from={3} /></span>
        </h2>
        <p className="work-sub">Tell us who you are, describe your idea, or pick a package — we&rsquo;ll shape it into a plan with you.</p>
      </motion.div>

      {/* who are you? */}
      <motion.div
        className="aud"
        data-track="off"
        role="radiogroup"
        aria-label="Who are you?"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.55, ease: EASE, delay: 0.1 }}
      >
        <LayoutGroup id="aud">
          {AUDIENCES.map((a) => {
            const on = a.id === aud;
            return (
              <button key={a.id} type="button" role="radio" aria-checked={on} className={`aud-opt${on ? " on" : ""}`} onClick={() => chooseAudience(a.id)}>
                {on && <motion.span layoutId="aud-pill" className="aud-pill" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className="aud-ic"><a.Icon size={18} strokeWidth={2.2} /></span>
                <span className="aud-label">{a.label}</span>
              </button>
            );
          })}
        </LayoutGroup>
      </motion.div>

      <motion.div className="sv-stage" style={{ scale: cScale, y: cY, rotateX: cTilt, transformPerspective: 1400 }}>
        <motion.span className="sv-halo" style={{ opacity: glow }} aria-hidden="true" />

        <div ref={composerRef} className={`sv-composer${focused ? " is-focused" : ""}${sent ? " is-sent" : ""}`}>
          <div className="sv-composer-in">
            <div className="sv-top">
              <span className="sv-brand">
                <span className="mark-tile sm" aria-hidden="true"><AdtsMark size={18} animated /></span>
                ADTS Assistant
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={audience.id} className="sv-aud-tag" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ duration: 0.25 }}>
                    {audience.tag}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="sv-status" aria-live="polite">
                <i className={demoOn ? "typing" : ""} />
                {sent ? "Enquiry ready" : demoOn ? "Showing examples" : focused ? "Listening" : "Ready"}
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {!sent ? (
                <motion.form
                  key="form"
                  onSubmit={submit}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <AnimatePresence initial={false}>
                    {selected.length > 0 && (
                      <motion.div
                        className="sv-tokens"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                      >
                        <AnimatePresence initial={false}>
                          {selected.map((id) => (
                            <motion.button
                              layout
                              key={id}
                              type="button"
                              className="sv-token"
                              onClick={() => toggle(id)}
                              aria-label={`Remove ${pkgName(id)}`}
                              initial={{ opacity: 0, scale: 0.7, y: 14 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.7 }}
                              transition={{ type: "spring", stiffness: 420, damping: 28 }}
                            >
                              {pkgName(id)} <X size={13} strokeWidth={2.6} />
                            </motion.button>
                          ))}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="sv-field">
                    <textarea
                      ref={taRef}
                      rows={2}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setFocused(false)}
                      onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
                      aria-label="Describe what you need"
                      placeholder={demoOn ? "" : audience.placeholder}
                    />
                    {demoOn && (
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={`${audience.id}-${demo.key}`}
                          className="sv-demo"
                          aria-hidden="true"
                          animate={demo.clearing ? { opacity: 0, filter: "blur(6px)", y: -6 } : { opacity: 1, filter: "blur(0px)", y: 0 }}
                          transition={{ duration: 0.35 }}
                        >
                          {[...demo.text].map((c, i) => <span key={i} className="tc">{c}</span>)}
                          <span className="caret" />
                        </motion.span>
                      </AnimatePresence>
                    )}
                  </div>

                  {/* suggested prompts for the chosen audience */}
                  <div className="sv-suggest" aria-label="Suggested requests">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {audience.demos.slice(0, 3).map((d, i) => (
                        <motion.button
                          key={`${audience.id}-${i}`}
                          type="button"
                          className="sv-sug"
                          onClick={() => { setText(d.text); setSelected((s) => (s.includes(d.pkg) ? s : [...s, d.pkg])); taRef.current?.focus(); }}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.3, ease: EASE, delay: i * 0.05 }}
                        >
                          {d.text}
                        </motion.button>
                      ))}
                    </AnimatePresence>
                  </div>

                  <div className="sv-bottom">
                    <span className="sv-hint">
                      {selected.length > 0
                        ? `${selected.length} package${selected.length > 1 ? "s" : ""} selected`
                        : "Press Enter to start · Shift + Enter for a new line"}
                    </span>
                    <motion.button type="submit" className={`sv-send${canSend ? " ready" : ""}`} disabled={!canSend} whileTap={{ scale: 0.96 }}>
                      <span>Start enquiry</span>
                      <span className="sv-send-ic"><ArrowUp size={17} strokeWidth={2.6} /></span>
                    </motion.button>
                  </div>
                </motion.form>
              ) : (
                <motion.div
                  key="sent"
                  className="sv-summary"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <motion.span className="sv-check" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 380, damping: 18, delay: 0.1 }}>
                    <Check size={22} strokeWidth={3} />
                  </motion.span>
                  <h3>Your enquiry is ready</h3>
                  {(sent.audience || sent.services.length > 0) && (
                    <div className="sv-sum-tokens">
                      {sent.audience && <span className="sv-token static aud-tok">{sent.audience}</span>}
                      {sent.services.map((id, i) => (
                        <motion.span key={id} className="sv-token static" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.06 }}>
                          {pkgName(id)}
                        </motion.span>
                      ))}
                    </div>
                  )}
                  {sent.text && <p className="sv-sum-text">&ldquo;{sent.text}&rdquo;</p>}
                  <p className="sv-sum-note">Book a free consultation and we&rsquo;ll walk through it with you.</p>
                  <div className="sv-sum-actions">
                    <Link href="/contact" className="btn btn-primary">Book a consultation <ArrowRight className="arrow" size={17} strokeWidth={2.4} /></Link>
                    <button type="button" className="wk-link" onClick={edit}><Pencil size={15} /> Edit</button>
                    <button type="button" className="sv-reset" onClick={reset}>Start over</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* packages for the chosen audience */}
      <div ref={pkRef} className="pk-zone">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={`t-${audience.id}`}
            className="pk-heading"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {audience.id === "other" ? "All our services" : `Packages ${audience.tag.toLowerCase()}`}
            <span>{audience.packages.length}</span>
          </motion.p>
        </AnimatePresence>

        <LayoutGroup id="pk">
          <motion.div layout className={`pk-grid n${audience.packages.length}`} data-track="off" style={reduce ? undefined : ({ "--p": pkIn } as unknown as React.CSSProperties)}>
            <AnimatePresence mode="popLayout">
              {audience.packages.map((p, i) => (
                <PackageCard
                  key={p.id}
                  p={p}
                  index={i}
                  open={openPkg === p.id}
                  added={selected.includes(p.id)}
                  lit={demoOn && demo.pkg === p.id}
                  onPreview={() => setOpenPkg((o) => (o === p.id ? null : p.id))}
                  onEnquire={() => enquire(p.id)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>
      </div>
    </section>
  );
}
