"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Clapperboard,
  Code2,
  Globe,
  GraduationCap,
  Pause,
  Play,
  ShoppingBag,
  Smartphone,
} from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;

const VIDEO = {
  desktop: { src: "/videos/mainvideoweb.mp4", poster: "/videos/mainvideoweb-poster.jpg" },
  mobile: { src: "/videos/phonevideoweb.mp4", poster: "/videos/phonevideoweb-poster.jpg" },
};

const SERVICES = [
  { label: "Websites", Icon: Globe },
  { label: "Mobile apps", Icon: Smartphone },
  { label: "Custom software", Icon: Code2 },
  { label: "School management", Icon: GraduationCap },
  { label: "E-commerce", Icon: ShoppingBag },
  { label: "Digital content", Icon: Clapperboard },
];

/* headline tokens — `accent` words get the brand-blue treatment + drawn underline */
const TITLE: { t: string; accent?: boolean; br?: boolean }[] = [
  { t: "We" }, { t: "build" }, { t: "websites,", accent: true }, { t: "apps", accent: true }, { t: "&", accent: true },
  { t: "software", accent: true }, { t: "for" }, { t: "startups," }, { t: "schools" }, { t: "and" }, { t: "businesses." },
];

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

  // smooth progress ring
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const v = videoRef.current;
      if (v && v.duration) progress.set(v.currentTime / v.duration);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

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

/* ─── Intro band under the film ─── */
function HeroIntro() {
  const view = { once: true, margin: "-60px" } as const;
  return (
    <div className="hero-intro">
      <div>
        <motion.div
          className="hero-eyebrow"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={view}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <span className="live" aria-hidden="true" />
          Kashmir-based technology company
        </motion.div>

        {/* in-view is detected on the heading itself: the words start clipped by their masks,
            so per-word observers would never fire */}
        <motion.h1 className="hero-title" initial="hidden" whileInView="show" viewport={view}>
          {TITLE.map((w, i) => (
            <span key={i}>
              <span className={`w${w.accent ? " accent" : ""}`}>
                <motion.span
                  variants={{ hidden: { y: "110%" }, show: { y: "0%" } }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.05 + i * 0.05 }}
                >
                  {w.t}
                </motion.span>
                {w.accent && w.t !== "&" && (
                  <motion.span
                    className="underline"
                    aria-hidden="true"
                    variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1 } }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.55 + i * 0.08 }}
                  />
                )}
              </span>
              {w.br ? <br /> : " "}
            </span>
          ))}
        </motion.h1>
      </div>

      <motion.div
        className="hero-sub"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={view}
        transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
      >
        <p className="hero-copy">
          From school websites and <b>RFID-based school management</b> to e-commerce stores and custom software —
          <b> ADTS Technologies</b> designs and builds digital products that are clear, reliable and easy to use.
        </p>
        <div className="hero-ctas">
          <a href="#contact" className="btn btn-primary">
            Book a free consultation <ArrowRight className="arrow" size={18} strokeWidth={2.4} />
          </a>
          <a href="#clients" className="btn btn-secondary">See who we work with</a>
        </div>
      </motion.div>

      <motion.ul
        className="service-rail"
        aria-label="What we build"
        initial="hidden"
        whileInView="show"
        viewport={view}
        variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.5 } }, hidden: {} }}
        style={{ listStyle: "none" }}
      >
        {SERVICES.map(({ label, Icon }) => (
          <motion.li
            key={label}
            className="service-chip"
            variants={{ hidden: { opacity: 0, y: 16, scale: 0.96 }, show: { opacity: 1, y: 0, scale: 1 } }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <span className="ic"><Icon size={16} strokeWidth={2.2} /></span>
            {label}
          </motion.li>
        ))}
      </motion.ul>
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
