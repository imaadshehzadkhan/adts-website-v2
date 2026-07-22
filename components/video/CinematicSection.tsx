"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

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

// Each slide gets a portion of the scroll range
function StorySlide({
  text,
  accent,
  size,
  progress,
}: {
  text: string;
  accent: string;
  size: string;
  progress: any;
}) {
  const opacity = useTransform(progress, [0, 0.15, 0.75, 1], [0, 1, 1, 0]);
  const blur = useTransform(progress, [0, 0.2, 0.8, 1], [12, 0, 0, 12]);
  const y = useTransform(progress, [0, 0.2, 0.8, 1], [30, 0, 0, -20]);

  const fontSize =
    size === "hero"
      ? "clamp(56px, 10vw, 120px)"
      : size === "large"
      ? "clamp(32px, 5vw, 64px)"
      : "clamp(24px, 3.5vw, 48px)";

  // Highlight accent word in blue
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
          filter: useTransform(blur, (v) => `blur(${v}px)`),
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

// Final statement
function FinalStatement({ progress }: { progress: any }) {
  const opacity = useTransform(progress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
  const y = useTransform(progress, [0, 0.2], [40, 0]);

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center"
      style={{ opacity }}
    >
      <motion.div style={{ y }}>
        <p
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(28px, 5vw, 64px)",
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
            fontSize: "clamp(28px, 5vw, 64px)",
            fontWeight: 700,
            color: "rgba(255,255,255,0.7)",
            lineHeight: 1.15,
            letterSpacing: "-0.03em",
            marginTop: "0.25em",
          }}
        >
          Serving Clients Worldwide.
        </p>
        {/* ADTS badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-8 flex justify-center"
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

// Mountain silhouette at bottom of video section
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
      {/* Far mountains */}
      <path
        d="M0 120L180 30L300 75L450 15L580 55L720 0L860 45L1000 20L1140 60L1280 25L1440 70V120H0Z"
        fill="rgba(255,255,255,0.04)"
      />
      {/* Near mountains */}
      <path
        d="M0 120L120 70L240 100L380 50L500 85L640 40L760 80L900 35L1040 75L1180 45L1320 90L1440 55V120H0Z"
        fill="rgba(255,255,255,0.07)"
      />
    </svg>
  );
}

export default function CinematicSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Total scroll range for the section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Each slide gets 1/(n+1) of the range
  const TOTAL = STORYBOARD_SLIDES.length + 1;
  function slideProgress(index: number) {
    const start = index / TOTAL;
    const end = (index + 1) / TOTAL;
    return useTransform(scrollYProgress, [start, end], [0, 1]);
  }

  return (
    <div ref={containerRef} style={{ height: `${(STORYBOARD_SLIDES.length + 2) * 100}vh` }}>
      {/* Sticky cinematic viewport */}
      <div
        className="sticky top-0 h-screen overflow-hidden"
        style={{ background: "#0A0F1A" }}
      >
        {/* Video placeholder — replace src with actual video */}
        <video
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 0.15 }}
        >
          {/* Placeholder: No src. Replace with actual video file */}
        </video>

        {/* Dark overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(10,15,26,0.3) 0%, rgba(10,15,26,0.7) 100%)",
          }}
          aria-hidden="true"
        />

        {/* Subtle radial glow from center */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(37, 99, 235, 0.12) 0%, transparent 65%)",
          }}
          aria-hidden="true"
        />

        {/* Storyboard slides */}
        <div className="absolute inset-0" aria-live="polite" aria-atomic="true">
          {STORYBOARD_SLIDES.map((slide, i) => (
            <StorySlide
              key={slide.id}
              text={slide.text}
              accent={slide.accent}
              size={slide.size}
              progress={slideProgress(i)}
            />
          ))}
          <FinalStatement progress={slideProgress(STORYBOARD_SLIDES.length)} />
        </div>

        {/* Progress dots */}
        <div
          className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-2"
          aria-hidden="true"
        >
          {[...Array(STORYBOARD_SLIDES.length + 1)].map((_, i) => (
            <ProgressDot
              key={i}
              index={i}
              total={TOTAL}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>

        {/* Mountain silhouette */}
        <CinematicMountains />

        {/* Section label */}
        <div
          className="absolute top-8 left-1/2 -translate-x-1/2"
        >
          <p
            className="text-xs tracking-[0.25em] uppercase"
            style={{
              color: "rgba(255,255,255,0.3)",
              fontFamily: "'Inter', sans-serif",
            }}
          >
            Our Story
          </p>
        </div>
      </div>
    </div>
  );
}

function ProgressDot({
  index,
  total,
  scrollYProgress,
}: {
  index: number;
  total: number;
  scrollYProgress: any;
}) {
  const start = index / total;
  const end = (index + 1) / total;
  const scale = useTransform(scrollYProgress, [start - 0.05, start + 0.05, end - 0.05, end], [1, 1.5, 1.5, 1]);
  const opacity = useTransform(scrollYProgress, [start - 0.05, start + 0.05, end - 0.05, end], [0.3, 1, 1, 0.3]);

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
