"use client";

import Hero3D from "@/components/motion/Hero3D";
import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { CASE_STUDIES, type FullCaseStudy } from "@/lib/caseStudies";
import AdtsMark from "@/components/brand/AdtsMark";

const EASE = [0.16, 1, 0.3, 1] as const;

function Hero({ c }: { c: FullCaseStudy }) {
  const words = c.project.name.split(" ");
  return (
    <header className="cd-hero">
      <Hero3D side="right" />
      <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease: EASE }}>
        <Link href="/case-studies" className="cd-back"><ArrowLeft size={15} strokeWidth={2} /> All case studies</Link>
      </motion.div>
      <motion.p className="kicker" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}>
        <i />Case study · {c.sector}<i />
      </motion.p>
      <h1 className="cd-title" aria-label={c.project.name}>
        {words.map((w, i) => (
          <span key={i} className="cd-w-wrap" aria-hidden="true">
            <span className="cd-w">
              <motion.span initial={{ y: "110%", rotate: 4 }} animate={{ y: "0%", rotate: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.2 + i * 0.08 }}>
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 && " "}
          </span>
        ))}
      </h1>
      <motion.p className="cd-lead" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.5 }}>
        {c.project.desc}
      </motion.p>
      <motion.dl className="cd-meta" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.08, delayChildren: 0.6 } }, h: {} }}>
        {[
          { k: "Sector", v: c.sector },
          { k: "Category", v: c.project.tag },
          { k: "Services", v: c.services.join(" · ") },
        ].map((m) => (
          <motion.div key={m.k} variants={{ h: { opacity: 0, y: 12 }, s: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}>
            <dt>{m.k}</dt><dd>{m.v}</dd>
          </motion.div>
        ))}
        {c.project.url && (
          <motion.div variants={{ h: { opacity: 0, y: 12 }, s: { opacity: 1, y: 0 } }}>
            <dt>Live</dt><dd><a href={c.project.url} target="_blank" rel="noopener noreferrer">Visit site ↗</a></dd>
          </motion.div>
        )}
      </motion.dl>
    </header>
  );
}

/* Big screenshot that grows from a card to full width as you scroll */
function Showcase({ c }: { c: FullCaseStudy }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const rotX = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const [shot, setShot] = useState(0);
  const app = c.project.visual === "marsiya";
  const src = c.gallery[shot] ?? c.project.img!;

  return (
    <section className="cd-show" aria-label="Project screens">
      <div ref={ref} className="cd-show-stage">
        <motion.div className={`cd-frame${app ? " app" : ""}`} style={{ scale, rotateX: rotX, transformPerspective: 1400 }}
          initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}>
          {!app && <div className="wk-bar" aria-hidden="true"><i /><i /><i /><span className="wk-url" /></div>}
          <div className="cd-screen">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={src} className="cd-shot" initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EASE }}>
                <Image src={src} alt={`${c.project.name} — screen ${shot + 1}`} fill sizes="(max-width: 1100px) 94vw, 1080px" preload={shot === 0}
                  style={{ objectFit: app ? "contain" : "cover", objectPosition: "50% 0" }} />
              </motion.div>
            </AnimatePresence>
            {!app && <span className="cd-scan" aria-hidden="true" />}
          </div>
        </motion.div>
      </div>
      {c.gallery.length > 1 && (
        <div className="cd-thumbs" role="tablist" aria-label="Choose screen">
          {c.gallery.map((g, i) => (
            <button key={g} type="button" role="tab" aria-selected={i === shot} className={i === shot ? "on" : ""} onClick={() => setShot(i)}>
              <Image src={g} alt="" fill sizes="120px" style={{ objectFit: "cover", objectPosition: "50% 0" }} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function Delivered({ c }: { c: FullCaseStudy }) {
  return (
    <section className="cd-body">
      <motion.div className="cd-block" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, ease: EASE }}>
        <span className="cd-num">01</span>
        <h2>The goal</h2>
        <p className="cd-goal">{c.goal}</p>
      </motion.div>

      <div className="cd-block">
        <motion.span className="cd-num" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>02</motion.span>
        <motion.h2 initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE }}>What we delivered</motion.h2>
        <motion.ul className="cd-list" initial="h" whileInView="s" viewport={{ once: true, margin: "-40px" }} variants={{ s: { transition: { staggerChildren: 0.09 } }, h: {} }}>
          {c.delivered.map((d) => (
            <motion.li key={d} variants={{ h: { opacity: 0, x: -16 }, s: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE } } }}>
              <motion.span className="cd-tick" variants={{ h: { scale: 0, rotate: -90 }, s: { scale: 1, rotate: 0, transition: { type: "spring", stiffness: 420, damping: 18 } } }}>
                <Check size={12} strokeWidth={3.2} />
              </motion.span>
              {d}
            </motion.li>
          ))}
        </motion.ul>
      </div>

      {c.results && c.results.length > 0 && (
        <motion.div className="cd-block" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE }}>
          <span className="cd-num">03</span>
          <h2>Results</h2>
          <ul className="cd-list">{c.results.map((r) => <li key={r}><span className="cd-tick"><Check size={12} strokeWidth={3.2} /></span>{r}</li>)}</ul>
        </motion.div>
      )}
    </section>
  );
}

function NextUp({ c }: { c: FullCaseStudy }) {
  const idx = CASE_STUDIES.findIndex((x) => x.id === c.id);
  const next = CASE_STUDIES[(idx + 1) % CASE_STUDIES.length];
  return (
    <section className="cd-next-wrap">
      <Link href={`/case-studies/${next.id}`} className="cd-next">
        <span className="cd-next-bg" aria-hidden="true">
          <Image src={next.project.img!} alt="" fill sizes="(max-width: 900px) 94vw, 1080px" style={{ objectFit: "cover", objectPosition: "50% 0" }} />
        </span>
        <span className="cd-next-copy">
          <small>Next case study</small>
          <b>{next.project.name}</b>
          <em>{next.sector}</em>
        </span>
        <span className="cd-next-go" aria-hidden="true"><ArrowRight size={20} strokeWidth={2} /></span>
      </Link>
      <motion.div className="cd-cta" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE }}>
        <span className="mark-tile sm"><AdtsMark size={22} animated /></span>
        <p>Want something like this for your {c.sector === "Education" ? "school" : "organization"}?</p>
        <Link href="/contact" className="btn btn-primary">Start a project <ArrowRight size={16} strokeWidth={2.2} /></Link>
      </motion.div>
    </section>
  );
}

export default function CaseDetail({ id }: { id: string }) {
  const c = CASE_STUDIES.find((x) => x.id === id)!;
  return (
    <main className="cd-page">
      <Hero c={c} />
      <Showcase c={c} />
      <Delivered c={c} />
      <NextUp c={c} />
    </main>
  );
}
