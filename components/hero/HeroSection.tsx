"use client";

import { motion } from "framer-motion";
import DeviceMockups from "./DeviceMockups";
import { HeroCTA, StatChip } from "./HeroCTA";
import { MapPin } from "lucide-react";

// Subtle mountain silhouette SVG for Kashmiri identity
function MountainSilhouette() {
  return (
    <svg
      viewBox="0 0 1200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "100%",
        opacity: 0.04,
        pointerEvents: "none",
      }}
      aria-hidden="true"
    >
      <path
        d="M0 200L120 80L200 130L320 40L420 110L520 20L620 90L720 10L820 80L920 30L1020 100L1100 50L1200 120V200H0Z"
        fill="#0F172A"
      />
    </svg>
  );
}

const HEADLINE_WORDS = ["We Build", "Digital Solutions", "That Help Businesses Grow."];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const lineVariants = {
  hidden: { opacity: 0, y: 28, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{
        background: "linear-gradient(160deg, #FFFFFF 0%, #F8FAFC 60%, #EFF6FF 100%)",
        paddingTop: "140px",
        paddingBottom: "80px",
      }}
      aria-label="Hero section"
    >
      {/* Dot grid background */}
      <div
        className="absolute inset-0 dot-grid"
        style={{ opacity: 0.4 }}
        aria-hidden="true"
      />

      {/* Kashmiri mountain silhouette */}
      <MountainSilhouette />

      {/* Subtle blue radial glow — very minimal */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: "20%",
          right: "10%",
          width: "480px",
          height: "480px",
          background:
            "radial-gradient(circle, rgba(37, 99, 235, 0.06) 0%, transparent 70%)",
          borderRadius: "50%",
        }}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 xl:gap-20 items-center">
          {/* ── Left Column ─────────────────────────────── */}
          <div className="flex flex-col gap-8">
            {/* Eyebrow badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
              className="flex items-center gap-2"
            >
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  background: "#DBEAFE",
                  color: "#1D4ED8",
                  border: "1px solid #BFDBFE",
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                <MapPin size={11} strokeWidth={2} />
                Built in Kashmir &bull; Serving the World
              </div>
            </motion.div>

            {/* Headline */}
            <motion.h1
              className="text-5xl sm:text-6xl xl:text-7xl font-bold leading-[1.08] tracking-tight"
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                color: "#0F172A",
              }}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {HEADLINE_WORDS.map((word, i) => (
                <motion.span
                  key={i}
                  variants={lineVariants}
                  className="block"
                  style={{
                    color: i === 1 ? "transparent" : "#0F172A",
                    WebkitTextStroke: i === 1 ? "2px #0F172A" : undefined,
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </motion.h1>

            {/* Subtext */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="text-lg leading-relaxed max-w-xl"
              style={{
                color: "#475569",
                fontFamily: "'Inter', sans-serif",
                lineHeight: "1.75",
              }}
            >
              ADTS Technologies partners with businesses, schools, and startups to
              build custom software, websites, mobile apps, AI solutions, and
              complete digital experiences that drive real growth.
            </motion.p>

            {/* CTA Buttons */}
            <HeroCTA delay={0.85} />

            {/* Trust stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1 }}
              className="flex items-center gap-3 flex-wrap"
            >
              <StatChip value="10,000+" label="App users" delay={1.05} />
              <StatChip value="8+" label="Core services" delay={1.15} />
              <StatChip value="Global" label="Client reach" delay={1.25} />
            </motion.div>
          </div>

          {/* ── Right Column — Device Mockups ───────────── */}
          <div className="relative h-[480px] lg:h-[560px] hidden sm:block">
            <DeviceMockups />
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.8 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
          aria-hidden="true"
        >
          <span
            className="text-xs tracking-widest uppercase"
            style={{ color: "#94A3B8", fontFamily: "'Inter', sans-serif", letterSpacing: "0.12em" }}
          >
            Scroll
          </span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-px h-8"
            style={{ background: "linear-gradient(to bottom, #CBD5E1, transparent)" }}
          />
        </motion.div>
      </div>
    </section>
  );
}
