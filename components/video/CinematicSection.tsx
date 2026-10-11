"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";

const STORYBOARD_SLIDES = [
  {
    id: "slide-1",
    text: "Businesses struggling with outdated processes.",
    accent: "struggling",
    size: "large",
  },
  {
    id: "slide-2",
    text: "Technology simplifies operations.",
    accent: "simplifies",
    size: "medium",
  },
  { id: "slide-3", text: "Custom Software.", accent: "Software", size: "hero" },
  { id: "slide-4", text: "Websites.", accent: "Websites", size: "hero" },
  { id: "slide-5", text: "Mobile Apps.", accent: "Apps", size: "hero" },
  { id: "slide-6", text: "AI Solutions.", accent: "AI", size: "hero" },
  { id: "slide-7", text: "Business Growth.", accent: "Growth", size: "hero" },
];

const TOTAL = STORYBOARD_SLIDES.length + 1; // +1 for final statement

// Helper: safely build a 4-point range within [start, end]
function safeRange(start: number, end: number): [number, number, number, number] {
  const pad = (end - start) * 0.2;
  return [start, start + pad, end - pad, end];
}

function StorySlide({
  text,
  accent,
  size,
  scrollYProgress,
  index,
}: {
  text: string;
  accent: string;
  size: string;
  scrollYProgress: MotionValue<number>;
  index: number;
}) {
  const start = index / TOTAL;
  const end = (index + 1) / TOTAL;
  const range = safeRange(start, end);

  const opacity = useTransform(scrollYProgress, range, [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [range[0], range[1]], [30, 0]);
  const blurRaw = useTransform(scrollYProgress, [range[0], range[1], range[2], range[3]], [14, 0, 0, 14]);
  const filterVal = useTransform(blurRaw, (v: number) => `blur(${v}px)`);

  const fontSize =
    size === "hero"
      ? "clamp(56px, 9vw, 108px)"
      : size === "large"
      ? "clamp(32px, 5vw, 60px)"
      : "clamp(24px, 3.5vw, 44px)";

  const parts = text.split(new RegExp(`(${accent})`, "i"));

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center px-8 text-center"
      style={{ opacity, y }}
    >
      <motion.p
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize,
          fontWeight: 700,
          color: "white",
          lineHeight: 1.1,
          letterSpacing: "-0.03em",
          filter: filterVal,
          maxWidth: "900px",
        }}
      >
        {parts.map((part, i) =>
          part.toLowerCase() === accent.toLowerCase() ? (
            <span key={i} style={{ color: "#60A5FA" }}>
              {part}
            </span>
          ) : (
            part
          )
        )}
      </motion.p>
    </motion.div>
  );
}

function FinalStatement({
  scrollYProgress,
}: {
  scrollYProgress: MotionValue<number>;
}) {
  const index = STORYBOARD_SLIDES.length;
  const start = index / TOTAL;
  const end = (index + 1) / TOTAL;
  const range = safeRange(start, end);

  const opacity = useTransform(scrollYProgress, range, [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [range[0], range[1]], [40, 0]);

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center"
      style={{ opacity }}
    >
      <motion.div style={{ y }}>
        <p
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(28px, 5vw, 72px)",
            fontWeight: 700,
            color: "white",
            lineHeight: 1.15,
            letterSpacing: "-0.03em",
          }}
        >
          Built in{" "}
          <span style={{ color: "#60A5FA" }}>Kashmir</span>.
        </p>
        <p
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(28px, 5vw, 72px)",
            fontWeight: 700,
            color: "rgba(255,255,255,0.5)",
            lineHeight: 1.15,
            letterSpacing: "-0.03em",
            marginTop: "0.2em",
          }}
        >
          Serving Clients Worldwide.
        </p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-10 flex justify-center"
        >
          <div
            className="inline-flex items-center gap-3 px-6 py-3 rounded-full"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
              backdropFilter: "blur(12px)",
            }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
              style={{
                background: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
                fontFamily: "'Space Grotesk', sans-serif",
              }}
            >
              AD
            </div>
            <span
              className="text-sm font-semibold text-white"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              ADTS Technologies
            </span>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function ProgressDot({
  index,
  scrollYProgress,
}: {
  index: number;
  scrollYProgress: MotionValue<number>;
}) {
  const start = index / TOTAL;
  const end = (index + 1) / TOTAL;
  const range = safeRange(start, end);

  const scale = useTransform(scrollYProgress, range, [1, 1.6, 1.6, 1]);
  const opacity = useTransform(scrollYProgress, range, [0.25, 1, 1, 0.25]);

  return (
    <motion.div
      style={{
        width: 5,
        height: 5,
        borderRadius: "50%",
        background: "white",
        scale,
        opacity,
      }}
    />
  );
}

function CinematicMountains() {
  return (
    <svg
      viewBox="0 0 1440 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "100%",
        pointerEvents: "none",
      }}
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <path
        d="M0 120L180 30L300 75L450 15L580 55L720 0L860 45L1000 20L1140 60L1280 25L1440 70V120H0Z"
        fill="rgba(255,255,255,0.04)"
      />
      <path
        d="M0 120L120 70L240 100L380 50L500 85L640 40L760 80L900 35L1040 75L1180 45L1320 90L1440 55V120H0Z"
        fill="rgba(255,255,255,0.065)"
      />
    </svg>
  );
}

export default function CinematicSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);

  const toggleSound = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <div
      ref={containerRef}
      style={{ height: `${(STORYBOARD_SLIDES.length + 2) * 100}vh` }}
      id="story"
      aria-label="ADTS story section"
    >
      {/* Sticky cinematic viewport */}
      <div
        className="sticky top-0 h-screen overflow-hidden"
        style={{ background: "#070D1A" }}
      >
        {/* Video element */}
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 0.4 }}
        >
          <source src="/images/adts-hero-web.mp4" type="video/mp4" />
        </video>

        {/* Cinematic dark overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(7,13,26,0.4) 0%, rgba(7,13,26,0.75) 100%)",
          }}
          aria-hidden="true"
        />

        {/* Subtle blue radial glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(37, 99, 235, 0.1) 0%, transparent 70%)",
          }}
          aria-hidden="true"
        />

        {/* Story slides */}
        <div className="absolute inset-0" role="region" aria-label="Story slides">
          {STORYBOARD_SLIDES.map((slide, i) => (
            <StorySlide
              key={slide.id}
              text={slide.text}
              accent={slide.accent}
              size={slide.size}
              scrollYProgress={scrollYProgress}
              index={i}
            />
          ))}
          <FinalStatement scrollYProgress={scrollYProgress} />
        </div>

        {/* Progress dots */}
        <div
          className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-2.5"
          aria-hidden="true"
        >
          {[...Array(TOTAL)].map((_, i) => (
            <ProgressDot key={i} index={i} scrollYProgress={scrollYProgress} />
          ))}
        </div>

        {/* Mountain silhouette — Kashmiri identity */}
        <CinematicMountains />

        {/* Section label */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2">
          <p
            style={{
              color: "rgba(255,255,255,0.28)",
              fontFamily: "'Inter', sans-serif",
              fontSize: "11px",
              letterSpacing: "0.25em",
              textTransform: "uppercase",
            }}
          >
            Our Story
          </p>
        </div>
      </div>
    </div>
  );
}
