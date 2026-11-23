"use client";

import { Fragment, useEffect, useRef } from "react";
import Image from "next/image";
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
  type Variants,
} from "framer-motion";
import { AnimatedStat, FEATURED, LOGOS, STATS } from "./TrustedBy";

const EASE = [0.16, 1, 0.3, 1] as const;
const TITLE = "Organizations That Trust ADTS";
const EYEBROW = "Trusted by businesses, schools & organizations";
const HALF = Math.ceil(LOGOS.length / 2);
const ROWS = [LOGOS.slice(0, HALF), LOGOS.slice(HALF)];

/* Every client on two endless rivers of logos that run in opposite directions. Scrolling
   the page pushes them faster (and can flip them), the band swings up from a tilted 3D
   plane as it arrives, and its edges fade so only part of the list is on screen at once.
   Each tile flickers on the first time the band comes into view. */
export default function TrustWall() {
  const wall = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const wallIn = useInView(wall, { once: true, margin: "-80px" });
  const headIn = useInView(head, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();

  // the band lies back like a table top and swings upright as it scrolls into view
  const { scrollYProgress } = useScroll({ target: wall, offset: ["start end", "center 55%"] });
  const tilt = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [48, 0]);
  const lift = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.82, 1]);

  return (
    <section id="clients" className="tw" aria-label="Organizations that trust ADTS">
      <div className="tw-bg" aria-hidden="true">
        <span className="tw-orbit" />
        <span className="tw-glow a" />
        <span className="tw-glow b" />
      </div>

      <div ref={head} className="tw-head">
        <p className="tw-eyebrow" aria-label={EYEBROW}>
          {[...EYEBROW].map((c, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              initial={{ opacity: 0, y: 8 }}
              animate={headIn ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, ease: EASE, delay: i * 0.012 }}
            >
              {c === " " ? " " : c}
            </motion.span>
          ))}
        </p>
        <h2 className="tw-title" aria-label={TITLE}>
          {TITLE.split(" ").map((w, wi, all) => (
            <Fragment key={wi}>
              <span className={`tw-word${wi === all.length - 1 ? " accent" : ""}`} aria-hidden="true">
                {[...w].map((c, ci) => (
                  <motion.span
                    key={ci}
                    initial={{ opacity: 0, y: "0.4em", filter: "blur(12px)" }}
                    animate={headIn ? { opacity: 1, y: "0em", filter: "blur(0px)" } : {}}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.25 + (all.slice(0, wi).join("").length + ci) * 0.028 }}
                  >
                    {c}
                  </motion.span>
                ))}
              </span>
              {wi < all.length - 1 ? " " : ""}
            </Fragment>
          ))}
        </h2>
      </div>

      <motion.figure
        className="tw-featured-chip"
        initial={reduce ? false : { opacity: 0, y: 20, filter: "blur(10px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <span className="tw-tag"><i /> Featured client</span>
        <span className="tw-featured-logo">
          <Image src={FEATURED.src} alt={FEATURED.alt} width={FEATURED.w} height={FEATURED.h} sizes="300px" />
        </span>
      </motion.figure>

      <motion.div ref={wall} className={`tw-river${wallIn ? " is-in" : ""}`} style={{ rotateX: tilt, scale: lift, transformPerspective: 1300 }}>
        {ROWS.map((row, r) => (
          <River key={r} logos={row} speed={r ? 2.2 : -2.6} active={wallIn} offset={r * 4} />
        ))}
        <span className="tw-beam" aria-hidden="true" />
      </motion.div>

      <div className="tw-stats">
        {STATS.map((s, i) => (
          <AnimatedStat key={s.label} index={i} {...s} />
        ))}
      </div>
    </section>
  );
}

/* one endless row: drifts on its own, rides the scroll velocity, wraps seamlessly */
function River({ logos, speed, active, offset }: { logos: typeof LOGOS; speed: number; active: boolean; offset: number }) {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-2000, 0, 2000], [-5, 0, 5], { clamp: false });
  const dir = useRef(1);
  const inView = useRef(false);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { margin: "120px 0px" });
  useEffect(() => { inView.current = seen; }, [seen]); // rows off screen stop moving
  // four copies of the row: wrapping at -25% keeps the loop seamless
  const x = useTransform(base, (v) => `${wrap(-25, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce || !inView.current) return;
    const b = boost.get();
    if (b < -0.05) dir.current = -1;
    else if (b > 0.05) dir.current = 1;
    base.set(base.get() + dir.current * speed * (delta / 1000) * (1 + Math.abs(b)));
  });

  return (
    <div ref={ref} className="tw-row">
      <motion.div className="tw-track" style={{ x }}>
        {[0, 1, 2, 3].map((copy) =>
          logos.map((l, i) => (
            <Tile key={`${copy}-${l.src}`} logo={l} hidden={copy > 0} delay={0.1 + ((i + offset) % 9) * 0.06} active={active} />
          )),
        )}
      </motion.div>
    </div>
  );
}

function Tile({ logo, hidden, delay, active }: { logo: (typeof LOGOS)[number]; hidden: boolean; delay: number; active: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.figure
      className="tw-tile"
      variants={TILE}
      custom={delay}
      initial={reduce ? false : "off"}
      animate={active ? "on" : "off"}
      title={logo.alt}
      aria-hidden={hidden ? "true" : undefined}
    >
      <span className="tw-logo" style={{ transform: logo.scale ? `scale(${logo.scale})` : undefined }}>
        <Image src={logo.src} alt={hidden ? "" : logo.alt} fill sizes="120px" style={{ objectFit: "contain" }} />
      </span>
    </motion.figure>
  );
}

/* a tile warms up like a sign: flashes, dips, steadies — while its blur dissolves */
const TILE: Variants = {
  off: { opacity: 0, scale: 0.8, y: 18, filter: "blur(12px) brightness(1.6)" },
  on: (d: number) => ({
    opacity: [0, 1, 0.25, 1, 0.6, 1],
    scale: 1,
    y: 0,
    filter: ["blur(12px) brightness(1.6)", "blur(4px) brightness(1.4)", "blur(5px) brightness(1.2)", "blur(0px) brightness(1)", "blur(0px) brightness(1)", "blur(0px) brightness(1)"],
    transition: {
      duration: 0.95,
      delay: d,
      times: [0, 0.18, 0.3, 0.5, 0.64, 1],
      scale: { duration: 0.8, ease: EASE, delay: d },
      y: { duration: 0.8, ease: EASE, delay: d },
    },
  }),
};
