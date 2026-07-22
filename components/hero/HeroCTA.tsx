"use client";

import { motion } from "framer-motion";

interface StatChipProps {
  value: string;
  label: string;
  delay?: number;
}

export function StatChip({ value, label, delay = 0 }: StatChipProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className="flex items-center gap-2 px-4 py-2 rounded-full"
      style={{
        background: "#F8FAFC",
        border: "1px solid #E2E8F0",
      }}
    >
      <span
        className="text-sm font-bold"
        style={{ color: "#2563EB", fontFamily: "'Space Grotesk', sans-serif" }}
      >
        {value}
      </span>
      <span
        className="text-xs"
        style={{ color: "#475569", fontFamily: "'Inter', sans-serif" }}
      >
        {label}
      </span>
    </motion.div>
  );
}

interface HeroCTAProps {
  delay?: number;
}

export function HeroCTA({ delay = 0 }: HeroCTAProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center gap-3 flex-wrap"
    >
      <motion.a
        href="#contact"
        className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        aria-label="Book a consultation with ADTS Technologies"
      >
        Book Consultation
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.a>
      <motion.a
        href="#portfolio"
        className="btn-secondary inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        aria-label="View ADTS portfolio"
      >
        View Portfolio
      </motion.a>
    </motion.div>
  );
}
