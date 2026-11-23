"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import type { Project } from "@/lib/projects";

const EASE = [0.16, 1, 0.3, 1] as const;

export function BrowserFrame({ p, sizes, priority = false }: { p: Project; sizes: string; priority?: boolean }) {
  return (
    <div className="wk-browser">
      <div className="wk-bar" aria-hidden="true">
        <i /><i /><i />
        <span className="wk-url" />
      </div>
      <div className="wk-screen">
        <Image
          src={p.img!}
          alt={`${p.name} — website screenshot`}
          fill
          sizes={sizes}
          preload={priority}
          style={{ objectFit: "cover", objectPosition: "50% 0" }}
        />
        <span className="wk-glint" aria-hidden="true" />
      </div>
    </div>
  );
}

/* The supplied 5-phone image, split into vertical strips at the gaps between
   phones so each phone can rise in on its own (centre first, then outward).
   At rest the strips line up exactly, so the image is shown unaltered. */
const CUTS = [0, 0.188, 0.388, 0.606, 0.801, 1];
const ORDER = [2, 1, 0, 1, 2]; // entrance order per strip (0 = first)

export function MarsiyaSuite({ sizes, animate = true }: { sizes: string; animate?: boolean }) {
  return (
    <div className="mz-suite" role="img" aria-label="Kashmiri Marsiya app — five screens: podcasts, home, splash, audio collection and recommended reciters">
      {CUTS.slice(0, -1).map((x0, i) => {
        const x1 = CUTS[i + 1];
        return (
          <motion.div
            key={i}
            className="mz-strip"
            style={{ clipPath: `inset(0 ${(1 - x1) * 100}% 0 ${x0 * 100}%)` }}
            initial={animate ? { y: 70, opacity: 0, scale: 0.96 } : false}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 170, damping: 22, delay: 0.05 + ORDER[i] * 0.13 }}
          >
            <Image src="/work/marsiya-suite.jpg" alt="" fill sizes={sizes} style={{ objectFit: "contain" }} />
          </motion.div>
        );
      })}
    </div>
  );
}

/* ADTENZ: no product screenshots yet, so an animated illustration of its
   signature feature — an RFID card tapping a reader — in brand colours. */
export function AdtenzArt({ animate = true }: { animate?: boolean }) {
  return (
    <motion.div
      className="az-art"
      initial={animate ? { opacity: 0, scale: 0.94 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, ease: EASE }}
      role="img"
      aria-label="ADTENZ — RFID card attendance illustration"
    >
      <div className="az-reader">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8.5 7.5a6 6 0 0 1 0 9" /><path d="M12 5a9.5 9.5 0 0 1 0 14" /><path d="M15.5 2.5a13 13 0 0 1 0 19" />
        </svg>
        <span className="az-led" />
        <span className="az-lbl">TAP CARD</span>
      </div>
      <span className="az-ring r1" /><span className="az-ring r2" /><span className="az-ring r3" />
      <div className="az-card">
        <span className="az-sheen" />
        <b>ADTENZ</b>
        <span className="az-chip" />
        <span className="az-ln" style={{ top: "62%", width: "42%" }} />
        <span className="az-ln" style={{ top: "71%", width: "27%", opacity: 0.7 }} />
        <small>STUDENT ID</small>
      </div>
      <div className="az-ok">
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
        Attendance marked
      </div>
    </motion.div>
  );
}

export function ProjectVisual({ p, sizes, animate = true, priority = false }: { p: Project; sizes: string; animate?: boolean; priority?: boolean }) {
  if (p.visual === "marsiya") return <MarsiyaSuite sizes={sizes} animate={animate} />;
  if (p.visual === "adtenz") return <AdtenzArt animate={animate} />;
  return <BrowserFrame p={p} sizes={sizes} priority={priority} />;
}
