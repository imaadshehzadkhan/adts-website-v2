"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowUpRight, GraduationCap, HandHeart, Landmark, Music2, ShoppingBag, Sprout } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;

/* Every example is a real project. Each card's video was generated from that
   project's real screenshots (public/videos/industries); `seg` is the seconds each
   project is on screen, so the matching chip can light up in sync. */
const INDUSTRIES = [
  {
    key: "education", name: "Education", line: "Schools, institutes and madrasas",
    desc: "Websites, ADTENZ school management and social media that help schools communicate with parents and run day to day.",
    Icon: GraduationCap, seg: 2.4,
    examples: ["The Heritage School", "Little Buds Public School", "Pioneer Institute", "Jamiatuz Zahra", "Dreamers Institute"],
  },
  {
    key: "ngo", name: "NGOs & Trusts", line: "Charities and community organizations",
    desc: "Websites and campaign content that share your mission, programmes and camps — and invite people to support you.",
    Icon: HandHeart, seg: 2.4,
    examples: ["Dr Syed Arshad Abbas Memorial Trust", "Mohalla Paatshala Foundation"],
  },
  {
    key: "retail", name: "Retail & E-commerce", line: "Shops and online brands",
    desc: "Online stores with product catalogues, carts and checkout, built around your products and customers.",
    Icon: ShoppingBag, seg: 0, examples: ["Valley Decants"],
  },
  {
    key: "agriculture", name: "Agriculture", line: "Agri-businesses and services",
    desc: "Websites that explain your services and make it easy for farmers and clients to book a consultation.",
    Icon: Sprout, seg: 0, examples: ["Zam Zam Agriserve"],
  },
  {
    key: "public", name: "Public Information", line: "Public offices and representatives",
    desc: "Digital platforms that present public work, information and updates clearly to citizens.",
    Icon: Landmark, seg: 0, examples: ["Aga Syed Ruhullah Mehdi"],
  },
  {
    key: "culture", name: "Culture & Community", line: "Heritage, faith and community apps",
    desc: "Mobile apps that preserve and share cultural collections — audio, text and recitations — with a wider audience.",
    Icon: Music2, seg: 0, examples: ["Kashmiri Marsiya App"],
  },
];

type Industry = (typeof INDUSTRIES)[number];

function IndustryCard({ it, index, on, onFocus }: { it: Industry; index: number; on: boolean; onFocus: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [now, setNow] = useState(0);

  // play only while on screen (and never for reduced-motion visitors)
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (reduce) { v.pause(); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
    }, { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);

  // light up the chip of the project currently in the video
  const onTime = () => {
    const v = videoRef.current;
    if (!v || !it.seg) return;
    setNow(Math.min(Math.floor(v.currentTime / it.seg), it.examples.length) % it.examples.length);
  };

  // gentle 3D tilt toward the cursor
  const rx = useMotionValue(0), ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 20 }), sry = useSpring(ry, { stiffness: 200, damping: 20 });

  return (
    <motion.div
      className={`ind-card${on ? " on" : ""}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, ease: EASE, delay: index * 0.07 }}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 1100 }}
      onMouseEnter={onFocus}
      onMouseMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        rx.set(((e.clientY - r.top) / r.height - 0.5) * -5);
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 6);
      }}
      onMouseLeave={() => { rx.set(0); ry.set(0); }}
      onFocus={onFocus}
      tabIndex={0}
    >
      {on && <motion.span layoutId="ind-glow" className="ind-glow" transition={{ type: "spring", stiffness: 260, damping: 30 }} />}

      <div className="ind-media">
        <video
          ref={videoRef}
          src={`/videos/industries/${it.key}.mp4`}
          poster={`/videos/industries/${it.key}.jpg`}
          muted
          loop
          playsInline
          autoPlay={!reduce}
          preload="metadata"
          onTimeUpdate={onTime}
          aria-label={`Preview of our ${it.name.toLowerCase()} projects`}
        />
        <span className="ind-shade" aria-hidden="true" />
        <span className="ind-scan" aria-hidden="true" />
        <span className="ind-badge"><it.Icon size={17} strokeWidth={2} /></span>
        <span className="ind-no">{String(index + 1).padStart(2, "0")}</span>
        <span className="ind-now">
          <i />
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={now} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }}>
              {it.examples[now]}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>

      <div className="ind-body">
        <span className="ind-name">{it.name}</span>
        <span className="ind-line">{it.line}</span>
        <span className="ind-desc">{it.desc}</span>
        <span className="ind-ex">
          {it.examples.map((e, k) => (
            <span key={e} className={`ind-chip${k === now ? " live" : ""}`}>{e}</span>
          ))}
        </span>
      </div>
    </motion.div>
  );
}

export default function Industries() {
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const reduce = useReducedMotion();

  // a spotlight that drifts across the industries until the visitor takes over
  useEffect(() => {
    if (reduce || hovering || !inView) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % INDUSTRIES.length), 3600);
    return () => clearTimeout(t);
  }, [active, hovering, inView, reduce]);

  return (
    <section id="industries" className="ind" aria-labelledby="ind-title">
      <motion.div
        className="sec-head"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <p className="kicker"><i />Industries we serve<i /></p>
        <h2 id="ind-title" className="sec-title">Built for the people <span>we work with.</span></h2>
        <p className="sec-sub">From classrooms to online stores — real projects we&rsquo;ve delivered across these sectors.</p>
      </motion.div>

      <div ref={ref} className="ind-grid" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
        {INDUSTRIES.map((it, i) => (
          <IndustryCard key={it.key} it={it} index={i} on={i === active} onFocus={() => setActive(i)} />
        ))}
      </div>

      <motion.div className="ind-foot" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.3 }}>
        <Link href="/portfolio" className="wk-link">See the projects <ArrowUpRight size={15} strokeWidth={2} /></Link>
      </motion.div>
    </section>
  );
}
