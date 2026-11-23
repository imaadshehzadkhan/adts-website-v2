"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { byId, type Project } from "@/lib/projects";

const EASE = [0.16, 1, 0.3, 1] as const;
const IDS = ["heritage", "mehdi", "blessup", "marsiya", "truelink", "safarehidayat", "afaan", "pioneer"];

/* Pinned section: scrolling down carries a horizontal journey through our projects.
   Each card's picture drifts inside its frame and its text rises as it arrives.
   Phones (and reduced motion) get a normal swipe row with snap points. */
export default function HorizontalWork() {
  const projects = IDS.map(byId).filter((p): p is Project => !!p?.img);
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [geo, setGeo] = useState({ pin: false, distance: 0, vw: 1, cards: [] as { left: number; width: number }[] });

  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const pin = !reduce && window.matchMedia("(min-width: 768px)").matches;
      const cards = [...el.querySelectorAll<HTMLElement>("[data-hw-card]")].map((c) => ({ left: c.offsetLeft, width: c.offsetWidth }));
      // stop when the last panel sits inside the track's right padding
      const last = el.lastElementChild as HTMLElement | null;
      const end = last ? last.offsetLeft + last.offsetWidth + parseFloat(getComputedStyle(el).paddingRight) : 0;
      setGeo({ pin, distance: Math.max(0, end - window.innerWidth), vw: window.innerWidth, cards });
    };
    const ro = new ResizeObserver(measure);
    // the track is as wide as the screen; its panels are what grow and shrink
    ro.observe(el);
    [...el.children].forEach((c) => ro.observe(c));
    window.addEventListener("resize", measure);
    measure();
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [reduce]);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.35 });
  const x = useTransform(smooth, (v) => -v * geo.distance);
  const bar = useTransform(smooth, [0, 1], [0, 1]);

  // where (0–1 through the pin) a card enters from the right and leaves on the left
  const range = (i: number): [number, number] => {
    const c = geo.cards[i];
    if (!c || !geo.distance) return [0, 1];
    return [(c.left - geo.vw) / geo.distance, (c.left + c.width) / geo.distance];
  };

  return (
    <section
      ref={section}
      id="portfolio"
      className={`hw${geo.pin ? " is-pinned" : ""}`}
      style={geo.pin ? { height: `calc(100vh + ${geo.distance}px)` } : undefined}
      aria-labelledby="hw-title"
    >
      <div className="hw-sticky">
        <motion.div ref={track} className="hw-track" style={geo.pin ? { x } : undefined}>
          <div className="hw-intro">
            <p className="hw-eyebrow">Selected work</p>
            <h2 id="hw-title" className="hw-title">
              <Mask delay={0}>A journey</Mask>
              <Mask delay={0.08} className="accent">through our work</Mask>
            </h2>
            <p className="hw-lead">
              Schools, public figures, travel brands and apps, each one built in Kashmir by our own team. Keep scrolling to see them.
            </p>
            <p className="hw-hint" aria-hidden="true">Scroll <i /> Explore</p>
          </div>

          {projects.map((p, i) => (
            <Card key={p.id} p={p} i={i} progress={smooth} range={range(i)} pinned={geo.pin} />
          ))}

          <div className="hw-outro">
            <p className="hw-quote">Your project could be the next card on this wall.</p>
            <Link href="/portfolio" className="hw-all">
              See the full portfolio <ArrowRight size={17} strokeWidth={2.4} />
            </Link>
          </div>
        </motion.div>

        {geo.pin && (
          <div className="hw-bar" aria-hidden="true">
            <motion.span style={{ scaleX: bar }} />
          </div>
        )}
      </div>
    </section>
  );
}

/* a line of the headline that rises out from behind a mask */
function Mask({ children, delay, className = "" }: { children: React.ReactNode; delay: number; className?: string }) {
  return (
    <span className="hw-mask">
      <motion.span
        className={`hw-line ${className}`}
        initial={{ y: "110%", rotate: 3 }}
        whileInView={{ y: "0%", rotate: 0 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}

function Card({ p, i, progress, range, pinned }: { p: Project; i: number; progress: MotionValue<number>; range: [number, number]; pinned: boolean }) {
  const imgX = useTransform(progress, range, ["-10%", "10%"]);
  const [a, b] = range;
  const textY = useTransform(progress, [a, a + (b - a) * 0.45], [70, 0]);
  const textO = useTransform(progress, [a, a + (b - a) * 0.45], [0, 1]);

  return (
    <motion.article
      data-hw-card
      className={`hw-card ${i % 2 ? "low" : "high"}`}
      // phones get a plain stack, so each card slides and dissolves in on its own
      {...(pinned ? { animate: { opacity: 1, y: 0, x: 0, rotate: 0, filter: "blur(0px)" }, transition: { duration: 0.4 } } : {
        initial: { opacity: 0, y: 60, x: i % 2 ? 40 : -40, rotate: i % 2 ? 2 : -2, filter: "blur(10px)" },
        whileInView: { opacity: 1, y: 0, x: 0, rotate: 0, filter: "blur(0px)" },
        viewport: { once: true, margin: "-60px" },
        transition: { duration: 0.9, ease: EASE },
      })}
    >
      <div className="hw-img">
        <motion.div className="hw-img-in" style={pinned ? { x: imgX } : undefined}>
          <Image src={p.img!} alt={`${p.name} — ${p.category}`} fill sizes="(min-width:768px) 40vw, 85vw" />
        </motion.div>
      </div>
      <span className="hw-shade" aria-hidden="true" />
      <span className="hw-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
      <motion.div className="hw-text" style={pinned ? { y: textY, opacity: textO } : undefined}>
        <p className="hw-tag">{p.tag}</p>
        <h3>{p.name}</h3>
        <p className="hw-desc">{p.desc}</p>
        <div className="hw-actions">
          {p.url && (
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="hw-btn primary">
              Visit website <ArrowUpRight size={15} strokeWidth={2.4} />
            </a>
          )}
          <Link href={`/portfolio#${p.id}`} className="hw-btn">
            Details <ArrowRight size={15} strokeWidth={2.4} />
          </Link>
        </div>
      </motion.div>
    </motion.article>
  );
}
