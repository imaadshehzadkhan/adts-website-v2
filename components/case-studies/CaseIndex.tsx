"use client";

import Hero3D from "@/components/motion/Hero3D";
import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CASE_STUDIES, type FullCaseStudy } from "@/lib/caseStudies";
import { MarsiyaSuite } from "@/components/work/Frames";

const EASE = [0.16, 1, 0.3, 1] as const;
const TITLE = "Case Studies.";

function Row({ c, i }: { c: FullCaseStudy; i: number }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const rot = useTransform(scrollYProgress, [0, 0.5, 1], [i % 2 ? -4 : 4, 0, i % 2 ? 3 : -3]);
  const flip = i % 2 === 1;
  const app = c.project.visual === "marsiya";

  return (
    <motion.article
      ref={ref}
      layout
      className={`cs-row${flip ? " flip" : ""}`}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <Link href={`/case-studies/${c.id}`} className="cs-media" aria-label={`Read the ${c.project.name} case study`}>
        <motion.div className="cs-media-in" style={{ y, rotateY: rot }}>
          {app ? (
            <MarsiyaSuite sizes="(max-width: 900px) 92vw, 640px" animate={false} />
          ) : (
            <div className="wk-browser">
              <div className="wk-bar" aria-hidden="true"><i /><i /><i /><span className="wk-url" /></div>
              <div className="wk-screen">
                <Image src={c.project.img!} alt={`${c.project.name} — screenshot`} fill sizes="(max-width: 900px) 92vw, 640px" style={{ objectFit: "cover", objectPosition: "50% 0" }} />
                <span className="wk-glint" aria-hidden="true" />
              </div>
            </div>
          )}
        </motion.div>
        <span className="cs-big-no" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
      </Link>

      <div className="cs-copy">
        <motion.p className="cs-sector" initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, ease: EASE }}>
          <i /> {c.sector}{c.project.preview && <em>Preview</em>}
        </motion.p>
        <motion.h2 initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE, delay: 0.05 }}>
          {c.project.name}
        </motion.h2>
        <motion.p className="cs-goal" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE, delay: 0.12 }}>
          {c.goal}
        </motion.p>
        <motion.ul className="cs-tags" initial="h" whileInView="s" viewport={{ once: true }} variants={{ s: { transition: { staggerChildren: 0.05, delayChildren: 0.2 } }, h: {} }}>
          {c.services.map((s) => (
            <motion.li key={s} variants={{ h: { opacity: 0, y: 8 }, s: { opacity: 1, y: 0 } }}>{s}</motion.li>
          ))}
        </motion.ul>
        <Link href={`/case-studies/${c.id}`} className="cs-read">
          Read case study <span><ArrowRight size={16} strokeWidth={2.2} /></span>
        </Link>
      </div>
    </motion.article>
  );
}

export default function CaseIndex() {
  const sectors = useMemo(() => ["All", ...Array.from(new Set(CASE_STUDIES.map((c) => c.sector)))], []);
  const [sector, setSector] = useState("All");
  const list = sector === "All" ? CASE_STUDIES : CASE_STUDIES.filter((c) => c.sector === sector);

  return (
    <main className="cs-page">
      <header className="cs-hero">
        <Hero3D side="both" />
        <motion.p className="kicker" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}>
          <i />Our case studies<i />
        </motion.p>
        <h1 className="cs-title" aria-label={TITLE}>
          {[...TITLE].map((ch, i) => (
            <span key={i} className="cs-ch" aria-hidden="true">
              <motion.span initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 0.8, ease: EASE, delay: 0.25 + i * 0.035 }}>
                {ch === " " ? " " : ch}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p className="sec-sub" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.6 }}>
          A closer look at what we built — the goal behind each project and what we delivered, shown with the real work.
        </motion.p>

        <motion.div className="cs-filters" role="radiogroup" aria-label="Filter by sector" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.75 }}>
          <LayoutGroup id="cs-filter">
            {sectors.map((s) => (
              <button key={s} type="button" role="radio" aria-checked={s === sector} className={s === sector ? "on" : ""} onClick={() => setSector(s)}>
                {s === sector && <motion.span layoutId="cs-pill" className="cs-pill" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span>{s}</span>
              </button>
            ))}
          </LayoutGroup>
        </motion.div>
      </header>

      <div className="cs-list">
        <AnimatePresence mode="popLayout">
          {list.map((c, i) => <Row key={c.id} c={c} i={i} />)}
        </AnimatePresence>
      </div>
    </main>
  );
}
