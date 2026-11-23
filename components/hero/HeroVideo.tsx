"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useInView,
  useTransform,
} from "framer-motion";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;

const VIDEO = {
  desktop: { src: "/videos/mainvideoweb.mp4?v=2", poster: "/videos/mainvideoweb-poster.jpg?v=2" },
  mobile: { src: "/videos/phonevideoweb.mp4?v=2", poster: "/videos/phonevideoweb-poster.jpg?v=2" },
};

/* ─── Hero video with play/pause + progress ring ─── */
function HeroFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const userPaused = useRef(false);
  const progress = useMotionValue(0);
  const dash = useTransform(progress, (p) => `${p * 138.2} 138.2`);

  // shrink into a rounded card as the page scrolls past
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start 160px", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const radius = useTransform(scrollYProgress, [0, 0.35], [0, 28]);
  const shadowA = useTransform(scrollYProgress, [0, 0.35], [0, 0.28]);
  const boxShadow = useMotionTemplate`0 40px 90px -40px rgba(19,41,118,${shadowA})`;

  // pick the 16:9 or 4:5 cut for the current screen, and swap it if the screen crosses the breakpoint
  const [variant, setVariant] = useState<"desktop" | "mobile" | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const set = () => setVariant(mq.matches ? "mobile" : "desktop");
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  const film = VIDEO[variant ?? "desktop"];

  // play only while on screen (and never auto-play for reduced-motion users)
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (reduce) { v.pause(); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !userPaused.current) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.15 });
    io.observe(v);
    return () => io.disconnect();
  }, [reduce, variant]);

  // smooth progress ring — only ticks while the film is actually playing
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    let raf = 0;
    const loop = () => {
      if (v.duration) progress.set(v.currentTime / v.duration);
      raf = requestAnimationFrame(loop);
    };
    const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
    const stop = () => cancelAnimationFrame(raf);
    v.addEventListener("play", start);
    v.addEventListener("pause", stop);
    if (!v.paused) start();
    return () => { stop(); v.removeEventListener("play", start); v.removeEventListener("pause", stop); };
  }, [progress, variant]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { userPaused.current = false; v.play().catch(() => {}); }
    else { userPaused.current = true; v.pause(); }
  };

  return (
    <div className="hero-stage">
      <motion.div
        ref={frameRef}
        className="hero-video-frame"
        style={{ scale, borderRadius: radius, boxShadow }}
        initial={{ opacity: 0, filter: "blur(10px)", y: 24 }}
        animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.25 }}
      >
        <video
          key={variant ?? "pending"}
          ref={videoRef}
          src={variant ? film.src : undefined}
          muted
          loop
          playsInline
          autoPlay={!reduce && variant !== null}
          preload="auto"
          poster={film.poster}
          disablePictureInPicture
          aria-label="ADTS Technologies — we help startups, schools and businesses with websites, apps and software"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
        </video>

        <button type="button" className="video-ctrl" onClick={toggle} aria-label={playing ? "Pause video" : "Play video"}>
          <svg className="ring" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="22" fill="none" stroke="rgba(19,41,118,.12)" strokeWidth="2" />
            <motion.circle cx="24" cy="24" r="22" fill="none" stroke="#2B57D9" strokeWidth="2" strokeLinecap="round" style={{ strokeDasharray: dash }} />
          </svg>
          {playing ? <Pause size={17} fill="#132976" strokeWidth={0} /> : <Play size={17} fill="#132976" strokeWidth={0} style={{ marginLeft: 2 }} />}
        </button>
      </motion.div>
    </div>
  );
}

/* ─── Motion-graphics message box under the film ─── */
type Piece = { words: string[]; kind?: "accent" | "marker" | "svc"; svc?: number; after?: string };
/* "We help businesses and schools embrace digital transformation through modern websites,
    custom software, innovative applications, and professional social media management." */
const MESSAGE: Piece[] = [
  { words: ["We", "help"] },
  { words: ["businesses"], kind: "accent" },
  { words: ["and"] },
  { words: ["schools"], kind: "accent" },
  { words: ["embrace"] },
  { words: ["digital", "transformation"], kind: "marker" },
  { words: ["through"] },
  { words: ["modern", "websites"], kind: "svc", svc: 0, after: "," },
  { words: ["custom", "software"], kind: "svc", svc: 1, after: "," },
  { words: ["innovative", "applications"], kind: "svc", svc: 2, after: "," },
  { words: ["and"] },
  { words: ["professional", "social", "media", "management"], kind: "svc", svc: 3, after: "." },
];
/* custom animated badge icons (white line-art on the brand gradient tile) */
function WebIcon() {
  return (
    <svg viewBox="0 0 24 24" className="bi bi-web" aria-hidden="true">
      <rect x="2.5" y="4" width="19" height="16" rx="3" />
      <path d="M2.5 8.5h19" />
      <circle cx="5.5" cy="6.25" r=".7" className="f" /><circle cx="7.7" cy="6.25" r=".7" className="f" />
      <path className="ln l1" d="M6 12.5h9" pathLength={1} />
      <path className="ln l2" d="M6 15.8h6" pathLength={1} />
    </svg>
  );
}
function CodeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="bi bi-code" aria-hidden="true">
      <path className="lb" d="M8 7.5 3.5 12 8 16.5" />
      <path className="rb" d="M16 7.5 20.5 12 16 16.5" />
      <path className="sl" d="M13.6 5.5 10.4 18.5" />
    </svg>
  );
}
function AppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="bi bi-app" aria-hidden="true">
      <rect x="6.5" y="2" width="11" height="20" rx="2.6" />
      <path d="M10.5 4.6h3" />
      {[[8.9, 8.2], [12.6, 8.2], [8.9, 11.9], [12.6, 11.9]].map(([x, y], i) => (
        <rect key={i} className={`tile t${i}`} x={x} y={y} width="2.6" height="2.6" rx=".6" />
      ))}
      <path d="M10.8 18.6h2.4" />
    </svg>
  );
}
function SocialIcon() {
  return (
    <svg viewBox="0 0 24 24" className="bi bi-social" aria-hidden="true">
      <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-4.5 3.5V17H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      <path className="heart f" d="M12 14.2 9.3 11.6a1.75 1.75 0 0 1 2.5-2.45l.2.2.2-.2a1.75 1.75 0 0 1 2.5 2.45Z" />
    </svg>
  );
}
const BADGES = [
  { Icon: WebIcon, label: "Websites", sub: "Design & build", pos: "tl" },
  { Icon: CodeIcon, label: "Software", sub: "Custom systems", pos: "tr" },
  { Icon: AppIcon, label: "Apps", sub: "Android & iOS", pos: "bl" },
  { Icon: SocialIcon, label: "Social media", sub: "Content & growth", pos: "br" },
];
// timeline (seconds after the box scrolls into view)
const T = { words: 0.55, wordStep: 0.034, marker: 1.75, svc: 2.15, svcStep: 0.3, cta: 3.3 };
const WORD_COUNT = MESSAGE.reduce((n, p) => n + p.words.length, 0);

function HeroIntro() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();
  // the sentence lights up word by word as it scrolls up the screen (fully lit once the box is in view)
  const { scrollYProgress: lit } = useScroll({ target: ref, offset: ["start 95%", "end end"] });
  let w = 0; // running word index for the stagger

  return (
    <div className="hero-intro">
      <div ref={ref} className={`hero-box-wrap${inView ? " is-in" : ""}`}>
        {/* outline traces itself, then hands over to the rotating gradient border */}
        <svg className="hero-trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <motion.rect
            x="0.5" y="0.5" width="99" height="99" rx="2.5" ry="5" vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={inView ? { pathLength: 1, opacity: [1, 1, 0] } : {}}
            transition={{ pathLength: { duration: 1.2, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 2.2, times: [0, 0.7, 1] } }}
          />
        </svg>
        {["tl", "tr", "bl", "br"].map((c, i) => (
          <motion.i
            key={c}
            className={`hero-corner ${c}`}
            aria-hidden="true"
            initial={{ scale: 0, opacity: 0 }}
            animate={inView ? { scale: [0, 1.3, 1], opacity: [0, 1, 1, 0] } : {}}
            transition={{ duration: 2.4, times: [0, 0.15, 0.25, 1], delay: 0.5 + i * 0.08 }}
          />
        ))}

        <motion.div
          className="hero-box"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.9, ease: EASE, delay: 0.25 }}
        >
          <div className="hero-box-bg" aria-hidden="true"><span /><span /></div>

          <p className="kicker" aria-label="What we do">
            <motion.i
              initial={{ scaleX: 0 }}
              animate={inView ? { scaleX: 1 } : {}}
              transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
              style={{ originX: 1 }}
            />
            {[..."What We Do"].map((c, i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
                transition={{ duration: 0.5, ease: EASE, delay: 0.3 + i * 0.04 }}
              >
                {c === " " ? "\u00a0" : c}
              </motion.span>
            ))}
            <motion.i
              initial={{ scaleX: 0 }}
              animate={inView ? { scaleX: 1 } : {}}
              transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
              style={{ originX: 0 }}
            />
          </p>

          <motion.h1 className="hero-title" style={reduce ? undefined : ({ "--p": lit } as unknown as React.CSSProperties)}>
            {MESSAGE.map((p, pi) => {
              const words = p.words.map((word, wi) => {
                const k = w / WORD_COUNT;
                const d = T.words + w++ * T.wordStep;
                return (
                  <span key={wi}>
                    <span className="w" style={{ "--k": k } as React.CSSProperties}>
                      <motion.span
                        initial={{ y: "115%", rotate: 4 }}
                        animate={inView ? { y: "0%", rotate: 0 } : {}}
                        transition={{ duration: 0.85, ease: EASE, delay: d }}
                      >
                        {word}
                      </motion.span>
                    </span>
                    {wi < p.words.length - 1 ? " " : ""}
                  </span>
                );
              });
              const delay =
                p.kind === "marker" ? T.marker : p.kind === "svc" ? T.svc + (p.svc ?? 0) * T.svcStep : 0;
              return (
                <span key={pi}>
                  <span className={p.kind ? `ph ${p.kind}` : undefined} style={p.kind ? { transitionDelay: `${delay}s` } : undefined}>
                    {words}
                  </span>
                  {p.after}
                  {pi < MESSAGE.length - 1 ? " " : ""}
                </span>
              );
            })}
          </motion.h1>

          <motion.span
            className="cta-wrap"
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: T.cta }}
          >
            <Link href="/contact" className="btn btn-primary hero-cta">
              Book a free consultation <ArrowRight className="arrow" size={18} strokeWidth={2.4} />
            </Link>
          </motion.span>
        </motion.div>

        {/* service badges pop out as each service is underlined, then keep floating */}
        {BADGES.map(({ Icon, label, sub, pos }, i) => (
          <motion.div
            key={label}
            className={`hero-badge ${pos}`}
            initial={{ opacity: 0, scale: 0.4, rotate: -12 }}
            animate={inView ? { opacity: 1, scale: 1, rotate: 0 } : {}}
            transition={{ type: "spring", stiffness: 320, damping: 16, delay: T.svc + i * T.svcStep + 0.25 }}
          >
            <span className="bf" style={{ animationDelay: `${i * -1.3}s` }}>
              <span className="ic"><Icon /></span>
              <span className="tx"><b>{label}</b><small>{sub}</small></span>
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function HeroVideo() {
  return (
    <section id="home" className="hero" aria-label="ADTS Technologies">
      <HeroFilm />
      <HeroIntro />
    </section>
  );
}
