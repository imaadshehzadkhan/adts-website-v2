"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

/* Decorative 3D scene behind a page hero: a spinning glass cube, a tilted glass ring,
   frosted panels and small orbs, all in one perspective space that leans towards the
   pointer and drifts as the page scrolls. Pure CSS 3D (no WebGL), so it stays light.
   Place it as the first child of a hero with `position: relative; isolation: isolate`. */
export default function Hero3D({ side = "right" }: { side?: "left" | "right" | "both" }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const px = useMotionValue(0), py = useMotionValue(0);
  const rx = useSpring(useTransform(py, [-1, 1], [10, -10]), { stiffness: 60, damping: 18 });
  const ry = useSpring(useTransform(px, [-1, 1], [-14, 14]), { stiffness: 60, damping: 18 });
  const { scrollY } = useScroll();
  const drift = useTransform(scrollY, [0, 800], [0, -120]);

  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px.set((e.clientX / window.innerWidth) * 2 - 1);
      py.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [px, py, reduce]);

  return (
    <div ref={ref} className={`fx3d s-${side}`} aria-hidden="true">
      <motion.div className="fx3d-space" style={reduce ? undefined : { rotateX: rx, rotateY: ry, y: drift }}>
        <div className="fx3d-cube">
          {["f", "b", "l", "r", "t", "d"].map((f) => <span key={f} className={`fc ${f}`} />)}
        </div>
        <div className="fx3d-ring" />
        <div className="fx3d-ring r2" />
        <div className="fx3d-panel p1"><i /><i /><i /></div>
        <div className="fx3d-panel p2"><i /><i /></div>
        <span className="fx3d-orb o1" />
        <span className="fx3d-orb o2" />
        <span className="fx3d-orb o3" />
        {side === "both" && (
          <div className="fx3d-mirror">
            <div className="fx3d-cube sm">
              {["f", "b", "l", "r", "t", "d"].map((f) => <span key={f} className={`fc ${f}`} />)}
            </div>
            <div className="fx3d-panel p3"><i /><i /></div>
            <span className="fx3d-orb o4" />
          </div>
        )}
      </motion.div>
    </div>
  );
}
