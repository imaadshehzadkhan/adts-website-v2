"use client";

import { motion } from "framer-motion";

interface StatChipProps {
  value: string;
  label: string;
}

export function StatChip({ value, label }: StatChipProps) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        padding: "9px 18px",
        borderRadius: "8px",
        background: "white",
        border: "1px solid #E2E8F0",
        boxShadow: "0 1px 4px rgba(15,23,42,0.05)",
      }}
    >
      <span
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 700,
          fontSize: "15px",
          color: "#2563EB",
          letterSpacing: "-0.02em",
        }}
      >
        {value}
      </span>
      <span
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "13px",
          color: "#64748B",
        }}
      >
        {label}
      </span>
    </div>
  );
}

export function HeroCTA() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
      {/* Primary — rectangular, bold */}
      <motion.a
        href="#contact"
        whileHover={{ scale: 1.02, y: -2 }}
        whileTap={{ scale: 0.98 }}
        aria-label="Book a consultation with ADTS Technologies"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "10px",
          padding: "15px 32px",
          borderRadius: "10px",
          background: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
          color: "white",
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 600,
          fontSize: "16px",
          letterSpacing: "-0.01em",
          textDecoration: "none",
          boxShadow: "0 8px 24px rgba(37,99,235,0.28), 0 1px 0 rgba(255,255,255,0.12) inset",
        }}
      >
        Book Consultation
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3.5 8h9M8.5 4L12.5 8l-4 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.a>

      {/* Secondary — outlined, rectangular */}
      <motion.a
        href="#portfolio"
        whileHover={{ scale: 1.02, y: -2 }}
        whileTap={{ scale: 0.98 }}
        aria-label="View ADTS Technologies portfolio"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "10px",
          padding: "14px 32px",
          borderRadius: "10px",
          background: "white",
          color: "#0F172A",
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 600,
          fontSize: "16px",
          letterSpacing: "-0.01em",
          textDecoration: "none",
          border: "1px solid #CBD5E1",
          boxShadow: "0 2px 8px rgba(15,23,42,0.06)",
        }}
      >
        View Portfolio
      </motion.a>
    </div>
  );
}
