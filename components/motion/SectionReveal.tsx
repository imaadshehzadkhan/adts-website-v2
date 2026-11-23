"use client";

import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

/* How a home section arrives the first time it scrolls into view:
   "left" / "right" glide in from the side, "rise" lifts up from below while
   its rounded frame opens out to full width. Transform/opacity only (plus a
   one-off clip for "rise"), so it stays smooth on phones. */
const VARIANTS = {
  left: { hidden: { opacity: 0, x: -110 }, show: { opacity: 1, x: 0 } },
  right: { hidden: { opacity: 0, x: 110 }, show: { opacity: 1, x: 0 } },
  rise: {
    hidden: { opacity: 0, y: 120, clipPath: "inset(6% 5% 0% 5% round 40px)" },
    show: { opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 0px)", transitionEnd: { clipPath: "none" } },
  },
} as const;

export default function SectionReveal({ from, children }: { from: keyof typeof VARIANTS; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <motion.div
      className="section-reveal"
      variants={VARIANTS[from]}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: from === "rise" ? 1.05 : 0.95, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
