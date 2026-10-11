"use client";

import { motion, useInView, useMotionValue, useSpring, useTransform } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef } from "react";

const LOGOS = [
  { src: "/logos/aiadlogo.png",     alt: "AI Ad Wale"  },
  { src: "/logos/dmlogo.png",       alt: "Dreamers Institute",         scale: 1.25 },
  { src: "/logos/drsyedlogo.webp",  alt: "Dr Syed Arshad Abbas Memorial Trust"    },
  { src: "/logos/heritagelogo.png", alt: "The Heritage School",   scale: 1.3  },
  { src: "/logos/logocqai.png",     alt: "CQAI"        },
  { src: "/logos/logojtz.png",      alt: "Jamiatuz Zahra",        scale: 1.25 },
  { src: "/logos/logolbps.png",     alt: "Little Buds Public School"        },
  { src: "/logos/marsiyalogo.png",  alt: "Kashmiri Marsiya",    scale: 1.25 },
  { src: "/logos/mohallalogo.webp", alt: "Mohalla Paatshala"     },
  { src: "/logos/pilogo.png",       alt: "Pioneer Institute of Learning",         scale: 1.25 },
];

const STATS = [
  { value: 25,   suffix: "+", label: "Institutions" },
  { value: 1200, suffix: "+", label: "Projects Delivered" },
  { value: 5,    suffix: "+", label: "Years of Experience" },
  { value: 100,  suffix: "%", label: "Client Satisfaction" },
];

function AnimatedStat({ value, suffix, label, index }: { value: number, suffix: string, label: string, index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 40, damping: 20 });
  const display = useTransform(spring, (current) => Math.round(current).toLocaleString() + suffix);

  useEffect(() => {
    if (isInView) {
      mv.set(value);
    }
  }, [isInView, mv, value]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      style={{
        display: "flex", flexDirection: "column", alignItems: "center", gap: "6px",
        flex: "1 1 180px",
        padding: "16px",
        cursor: "default",
      }}
    >
      <motion.span style={{
        fontFamily: "var(--font-display), sans-serif",
        fontWeight: 900,
        fontSize: "clamp(36px, 4vw, 48px)",
        letterSpacing: "-0.04em",
        lineHeight: 1,
        background: "linear-gradient(135deg, #132976 0%, #2B57D9 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}>
        {display}
      </motion.span>
      <span style={{
        fontFamily: "var(--font-display), sans-serif",
        fontSize: "13px", color: "#5D6787",
        fontWeight: 600, letterSpacing: "0.05em",
        textTransform: "uppercase", textAlign: "center"
      }}>
        {label}
      </span>
    </motion.div>
  );
}

export default function TrustedBy() {
  return (
    <section
      id="clients"
      aria-label="Organizations that trust ADTS"
      style={{
        background: "#F6F8FD",
        borderTop: "1px solid rgba(19,41,118,0.08)",
        padding: "100px 48px 80px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "48px",
        overflow: "hidden",
      }}
    >
      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px", textAlign: "center" }}
      >
        {/* Eyebrow */}
        <span style={{
          fontFamily: "var(--font-display), sans-serif",
          fontSize: "12px",
          fontWeight: 700,
          letterSpacing: "0.2em",
          color: "#2B57D9",
          textTransform: "uppercase",
        }}>
          Trusted by Businesses, Schools & Organizations
        </span>

        <h2 style={{
          fontFamily: "var(--font-display), sans-serif",
          fontWeight: 900,
          fontSize: "clamp(32px, 5vw, 58px)",
          letterSpacing: "-0.04em",
          lineHeight: 1.05,
          margin: 0,
          background: "linear-gradient(135deg, #132976 0%, #2B57D9 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}>
          Organizations That Trust ADTS
        </h2>
      </motion.div>

      {/* ── Logo Grid — 5 + 5 ── */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(5, 1fr)",
        gap: "48px 40px",
        width: "100%",
        maxWidth: "1040px",
        alignItems: "center",
        justifyItems: "center",
      }}>
        {LOGOS.map((logo, i) => (
          <motion.div
            key={logo.alt}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ scale: 1.08 }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              height: "120px",
              cursor: "default",
            }}
          >
            <div style={{
              position: "relative",
              width: "180px",
              height: "110px",
              transform: logo.scale ? `scale(${logo.scale})` : "none"
            }}>
              <Image
                src={logo.src}
                alt={logo.alt}
                fill
                style={{ objectFit: "contain" }}
                sizes="180px"
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Divider ── */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{
          width: "100%", maxWidth: "900px", height: "1px",
          background: "linear-gradient(90deg, transparent, rgba(19,41,118,0.12), rgba(19,41,118,0.12), transparent)",
          transformOrigin: "center",
        }}
      />

      {/* ── Animated Stats row ── */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          width: "100%",
          maxWidth: "1040px",
          marginTop: "-16px", // Bring it closer up to the divider
        }}
      >
        {STATS.map((stat, i) => (
          <AnimatedStat
            key={stat.label}
            index={i}
            value={stat.value}
            suffix={stat.suffix}
            label={stat.label}
          />
        ))}
      </div>
    </section>
  );
}
