"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";

/* A layer of a stacked group (wrap the layers in a `.stack-group`). Once a layer's
   bottom reaches the bottom of the screen it stays pinned — until the group ends —
   and the next layer slides up over it on rounded corners while it sinks back
   (scales down and dims). A layer taller than the screen is read in full first.
   Reduced-motion visitors get a normal scrolling page. */
export default function StackLayer({ children, first = false, last = false }: { children: React.ReactNode; first?: boolean; last?: boolean }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [geo, setGeo] = useState({ top: 0, origin: "50% 50%" });
  const cover = useMotionValue(0); // 0 → nothing over this section, 1 → the next one fully covers it

  useEffect(() => {
    if (reduce || last) return;
    const el = layer.current, s = sentinel.current;
    if (!el || !s) return;
    let start = 0, vh = 1;
    const update = () => cover.set(Math.min(1, Math.max(0, (window.scrollY - start) / vh)));
    const measure = () => {
      const h = el.offsetHeight;
      vh = window.innerHeight;
      // the sentinel stays in normal flow, so it gives the section's real position
      start = s.getBoundingClientRect().top + window.scrollY + h - vh;
      // pin with the section's end flush to the bottom of the screen (short sections included),
      // and sink back around the middle of whatever part of it is on screen
      const next = { top: vh - h, origin: `50% ${h > vh ? h - vh / 2 : h / 2}px` };
      setGeo((g) => (g.top === next.top && g.origin === next.origin ? g : next));
      update();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => { ro.disconnect(); window.removeEventListener("scroll", update); window.removeEventListener("resize", measure); };
  }, [reduce, last, cover]);

  const scale = useTransform(cover, [0, 1], [1, 0.92]);
  const radius = useTransform(cover, [0, 0.4], [first ? 0 : 36, 36]);
  const shade = useTransform(cover, [0, 1], [0, 0.62]);

  if (reduce) return <div className={`stack-layer${first ? " is-first" : ""}`}>{children}</div>;

  return (
    <>
      <div ref={sentinel} aria-hidden="true" />
      <motion.div
        ref={layer}
        className={`stack-layer is-stacking${first ? " is-first" : ""}${last ? " is-last" : ""}`}
        style={last ? undefined : { top: geo.top, transformOrigin: geo.origin, scale, borderTopLeftRadius: radius, borderTopRightRadius: radius }}
      >
        {children}
        {!last && <motion.span className="stack-shade" style={{ opacity: shade }} aria-hidden="true" />}
      </motion.div>
    </>
  );
}
