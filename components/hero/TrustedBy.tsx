"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { useEffect, useRef } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

export const FEATURED = { src: "/logos/logoagha.png", alt: "Aga Syed Ruhullah Mehdi — Voice of the Voiceless", w: 602, h: 134 };

/* order: Heritage, Pioneer, then the rest */
export const LOGOS = [
  { src: "/logos/heritagelogo.png", alt: "The Heritage School", scale: 1.3 },
  { src: "/logos/pilogo.png", alt: "Pioneer Institute of Learning", scale: 1.25 },
  { src: "/logos/drsyedlogo.webp", alt: "Dr Syed Arshad Abbas Memorial Trust" },
  { src: "/logos/logolbps.png", alt: "Little Buds Public School" },
  { src: "/logos/logojtz.png", alt: "Jamiatuz Zahra", scale: 1.25 },
  { src: "/logos/dmlogo.png", alt: "Dreamers Institute", scale: 1.25 },
  { src: "/logos/marsiyalogo.png", alt: "Kashmiri Marsiya", scale: 1.25 },
  { src: "/logos/mohallalogo.webp", alt: "Mohalla Paatshala" },
  { src: "/logos/aiadlogo.png", alt: "AI Ad Wale" },
  { src: "/logos/logocqai.png", alt: "CQAI" },
  { src: "/logos/truelinklogo.png", alt: "Truelink Solutions — Trusted BPO Partner", scale: 1.3 },
  { src: "/logos/afaanlogo.webp", alt: "Aafaan Tour & Travel", scale: 1.2 },
  { src: "/logos/safarlogo.webp", alt: "Safar-e-Hidayat Tours & Travels", scale: 1.15 },
  { src: "/logos/valleydecantslogo.webp", alt: "Valley Decants — From Bottle, to You!", scale: 1.1 },
  { src: "/logos/zamzamlogo.webp", alt: "Zam Zam Agriserve", scale: 1.1 },
  { src: "/logos/hgmhslogo.webp", alt: "HGMHS", scale: 1.05 },
  { src: "/logos/blessuplogo.png", alt: "Blessup Holidays — Explore Kashmir", scale: 1.1 },
];

export const STATS = [
  { value: 25, suffix: "+", label: "Institutions" },
  { value: 1200, suffix: "+", label: "Projects Delivered" },
  { value: 5, suffix: "+", label: "Years of Experience" },
  { value: 100, suffix: "%", label: "Client Satisfaction" },
];

const TITLE = "Organizations That Trust ADTS";
const EYEBROW = "Trusted by businesses, schools & organizations";

/* ─── Title revealed by the brand's three slashes sweeping across (same motif as the hero film) ─── */
function SlashTitle() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const D = 1.15;
  return (
    <div ref={ref} className="slash-title">
      <motion.h2
        initial={{ clipPath: "inset(-10% 100% -10% 0)" }}
        animate={inView ? { clipPath: "inset(-10% -2% -10% 0)" } : {}}
        transition={{ duration: D, ease: [0.65, 0, 0.35, 1], delay: 0.35 }}
      >
        {TITLE.split(" ").map((w, i) => (
          <span key={i} className={i === 3 ? "accent" : undefined}>{w}{" "}</span>
        ))}
      </motion.h2>
      {[0, 1, 2].map((i) => (
        <motion.i
          key={i}
          className={`slash s${i}`}
          aria-hidden="true"
          initial={{ left: "-12%", opacity: 0 }}
          animate={inView ? { left: ["-12%", "106%"], opacity: [0, 1, 1, 0] } : {}}
          transition={{ duration: D, ease: [0.65, 0, 0.35, 1], delay: 0.35 - i * 0.06, opacity: { duration: D, times: [0, 0.1, 0.85, 1], delay: 0.35 - i * 0.06 } }}
        />
      ))}
    </div>
  );
}

/* ─── Featured client: card outline traces itself, then the logo wipes in ─── */
function FeaturedCard() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      className="featured-card"
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.9, ease: EASE, delay: 0.9 }}
    >
      <svg className="featured-trace" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100">
        <motion.rect
          x="0.5" y="0.5" width="99" height="99" rx="6" ry="20" vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0, opacity: 1 }}
          animate={inView ? { pathLength: 1, opacity: [1, 1, 0] } : {}}
          transition={{ pathLength: { duration: 1.4, ease: [0.65, 0, 0.35, 1], delay: 1.0 }, opacity: { duration: 2.6, times: [0, 0.75, 1], delay: 1.0 } }}
        />
      </svg>
      <motion.span
        className="featured-tag"
        initial={{ opacity: 0, y: 8 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: EASE, delay: 1.9 }}
      >
        <i /> Featured client
      </motion.span>
      <motion.div
        className="featured-logo"
        initial={{ clipPath: "inset(0 100% 0 0)", filter: "blur(6px)" }}
        animate={inView ? { clipPath: "inset(0 0% 0 0)", filter: "blur(0px)" } : {}}
        transition={{ duration: 1.1, ease: EASE, delay: 1.5 }}
      >
        <Image src={FEATURED.src} alt={FEATURED.alt} width={FEATURED.w} height={FEATURED.h} sizes="(max-width: 640px) 80vw, 520px" />
      </motion.div>
    </motion.div>
  );
}

/* ─── One logo tile: flips up into place, floats, tilts toward the cursor ─── */
function LogoTile({ logo, index, delay, scatter }: { logo: (typeof LOGOS)[number]; index: number; delay: number; scatter?: React.CSSProperties }) {
  const rx = useMotionValue(0), ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 220, damping: 18 }), sry = useSpring(ry, { stiffness: 220, damping: 18 });
  return (
    <motion.div
      className="logo-tile-wrap"
      style={scatter}
      variants={{
        hidden: { opacity: 0, y: 50, rotateX: -70, scale: 0.85, filter: "blur(8px)" },
        show: { opacity: 1, y: 0, rotateX: 0, scale: 1, filter: "blur(0px)" },
      }}
      transition={{ duration: 1.0, ease: EASE, delay }}
    >
      <motion.div
        className="logo-tile"
        style={{ rotateX: srx, rotateY: sry }}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          rx.set(((e.clientY - r.top) / r.height - 0.5) * -14);
          ry.set(((e.clientX - r.left) / r.width - 0.5) * 14);
        }}
        onMouseLeave={() => { rx.set(0); ry.set(0); }}
      >
        <div className="tile-float" style={{ animationDelay: `${(index % 5) * -0.7}s` }}>
          <div className="tile-logo" style={{ transform: logo.scale ? `scale(${logo.scale})` : undefined }}>
            <Image src={logo.src} alt={logo.alt} fill sizes="180px" style={{ objectFit: "contain" }} />
          </div>
        </div>
        <span className="tile-sheen" style={{ animationDelay: `${(index % 5) * 0.12}s` }} aria-hidden="true" />
      </motion.div>
    </motion.div>
  );
}

/* where a tile starts before it flies into the grid: thrown outward from the centre,
   up for the top row and down for the bottom one, with a little spin */
function scatterFor(r: number, c: number, n: number): React.CSSProperties {
  const off = c - (n - 1) / 2;
  return {
    "--sx": `${off * 90}px`,
    "--sy": `${(r === 0 ? -1 : 1) * (120 + Math.abs(off) * 30)}px`,
    "--sr": `${(c % 2 ? 1 : -1) * (10 + ((c * 7) % 12))}deg`,
    "--o": (Math.abs(off) / n) * 0.5 + r * 0.08,
  } as React.CSSProperties;
}

function LogoGrid() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x1 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-36, 36]);
  const x2 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [36, -36]);
  // the tiles start scattered round the section and fly into the grid as it scrolls up
  const { scrollYProgress: assemble } = useScroll({ target: ref, offset: ["start end", "start 30%"] });
  const half = Math.ceil(LOGOS.length / 2);
  const rows = [LOGOS.slice(0, half), LOGOS.slice(half)];
  // tiles land from the centre outward
  const delayFor = (r: number, c: number) => 1.2 + Math.abs(c - (half - 1) / 2) * 0.12 + r * 0.18;

  return (
    <motion.div ref={ref} className="logo-grid" style={{ perspective: 1200, "--cols": half, ...(reduce ? {} : { "--a": assemble }) } as unknown as React.CSSProperties}>
      {/* guide lines draw first, like a layout being set up */}
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="guide"
          style={{ top: `${i * 50}%` }}
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={inView ? { scaleX: 1, opacity: 1 } : {}}
          transition={{ duration: 1.1, ease: EASE, delay: 0.9 + i * 0.1 }}
        />
      ))}
      {rows.map((row, r) => (
        <motion.div
          key={r}
          className="logo-row"
          style={{ x: r === 0 ? x1 : x2 }}
          initial="hidden"
          animate={inView ? "show" : "hidden"}
        >
          {row.map((logo, c) => (
            <LogoTile key={logo.src} logo={logo} index={r * half + c} delay={delayFor(r, c)} scatter={scatterFor(r, c, row.length)} />
          ))}
        </motion.div>
      ))}
    </motion.div>
  );
}

export function AnimatedStat({ value, suffix, label, index }: { value: number; suffix: string; label: string; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 40, damping: 20 });
  const display = useTransform(spring, (current) => Math.round(current).toLocaleString() + suffix);

  useEffect(() => {
    if (isInView) mv.set(value);
  }, [isInView, mv, value]);

  return (
    <motion.div
      ref={ref}
      className="stat"
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay: index * 0.12, ease: EASE }}
    >
      <motion.span className="stat-num">{display}</motion.span>
      <motion.span
        className="stat-bar"
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={isInView ? { scaleX: 1 } : {}}
        transition={{ duration: 1.2, ease: EASE, delay: 0.3 + index * 0.12 }}
      />
      <span className="stat-label">{label}</span>
    </motion.div>
  );
}

export default function TrustedBy() {
  const headRef = useRef<HTMLDivElement>(null);
  const headIn = useInView(headRef, { once: true, margin: "-80px" });

  return (
    <section id="clients" className="clients" aria-label="Organizations that trust ADTS">
      {/* background: soft disc + slowly turning orbit ring (motif from the hero film) */}
      <div className="clients-bg" aria-hidden="true">
        <svg viewBox="0 0 600 600">
          <circle cx="300" cy="300" r="290" fill="none" stroke="rgba(19,41,118,.16)" strokeWidth="1.2" strokeDasharray="3 9" />
          <circle cx="300" cy="10" r="5" fill="#2B57D9" />
        </svg>
      </div>

      <div ref={headRef} className="clients-head">
        <p className="clients-eyebrow" aria-label={EYEBROW}>
          {[...EYEBROW].map((c, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              initial={{ opacity: 0, y: 8 }}
              animate={headIn ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, ease: EASE, delay: i * 0.014 }}
            >
              {c === " " ? " " : c}
            </motion.span>
          ))}
        </p>
        <SlashTitle />
      </div>

      <FeaturedCard />
      <LogoGrid />

      <motion.div
        className="clients-divider"
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: EASE }}
      />

      <div className="stats-row">
        {STATS.map((stat, i) => (
          <AnimatedStat key={stat.label} index={i} {...stat} />
        ))}
      </div>
    </section>
  );
}
