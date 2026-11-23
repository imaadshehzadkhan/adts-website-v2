"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "framer-motion";

type Word = { t: string; style: "solid" | "outline" | "accent" | "accent-outline" };

const ROW_A: Word[] = [
  { t: "Websites", style: "solid" },
  { t: "Mobile Apps", style: "outline" },
  { t: "Custom Software", style: "accent" },
  { t: "ADTENZ", style: "outline" },
];
const ROW_B: Word[] = [
  { t: "Social Media", style: "accent-outline" },
  { t: "School ERP", style: "solid" },
  { t: "E-commerce", style: "outline" },
  { t: "Built in Kashmir", style: "accent" },
];

/* A row that drifts on its own and speeds up (or reverses) with the scroll. */
function Row({ words, speed, active }: { words: Word[]; speed: number; active: boolean }) {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-2000, 0, 2000], [-4, 0, 4], { clamp: false });
  const dir = useRef(1);
  // four copies of the words: wrap at -25% so the loop is seamless
  const x = useTransform(base, (v) => `${wrap(-25, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce || !active) return; // nothing to move while the band is off screen
    const b = boost.get();
    if (b < 0) dir.current = -1;
    else if (b > 0) dir.current = 1;
    base.set(base.get() + dir.current * speed * (delta / 1000) * (1 + Math.abs(b)));
  });

  const set = (copy: number) =>
    words.map((w) => (
      <span key={`${copy}-${w.t}`} className="bm-item" aria-hidden={copy > 0 ? "true" : undefined}>
        <span className={`bm-word ${w.style}`}>{w.t}</span>
        <i className="bm-dot" aria-hidden="true" />
      </span>
    ));

  return (
    <div className="bm-row">
      <motion.div className="bm-track" style={{ x }}>
        {[0, 1, 2, 3].map(set)}
      </motion.div>
    </div>
  );
}

export default function BoldMarquee() {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, { margin: "100px 0px" });
  return (
    <section ref={ref} className="bm" aria-label="What ADTS Technologies builds">
      <Row words={ROW_A} speed={-1.6} active={active} />
      <Row words={ROW_B} speed={1.3} active={active} />
    </section>
  );
}
