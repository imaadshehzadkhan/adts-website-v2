"use client";

import Hero3D from "@/components/motion/Hero3D";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FILTERS, PROJECTS, type Category, type Project } from "@/lib/projects";
import { ProjectVisual } from "./Frames";
import { FilterTabs } from "./WorkShowcase";

const EASE = [0.16, 1, 0.3, 1] as const;
type FilterId = "all" | Category;

const TITLE = "Everything We've Built.";

function Card({ p, index }: { p: Project; index: number }) {
  const rx = useMotionValue(0), ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 20 }), sry = useSpring(ry, { stiffness: 200, damping: 20 });
  const wide = p.visual !== "web";
  return (
    <motion.article
      id={p.id}
      layout
      className={`pf-card${wide ? " wide" : ""}`}
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, filter: "blur(6px)", transition: { duration: 0.3 } }}
      transition={{ duration: 0.55, ease: EASE, delay: Math.min(index, 8) * 0.06 }}
    >
      <motion.div
        className={`pf-media ${p.visual}`}
        style={{ rotateX: srx, rotateY: sry }}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          rx.set(((e.clientY - r.top) / r.height - 0.5) * -6);
          ry.set(((e.clientX - r.left) / r.width - 0.5) * 8);
        }}
        onMouseLeave={() => { rx.set(0); ry.set(0); }}
      >
        <ProjectVisual p={p} sizes={wide ? "(max-width: 760px) 92vw, 760px" : "(max-width: 760px) 92vw, 420px"} />
        {p.preview && <span className="wk-chip b">Preview · launching soon</span>}
      </motion.div>
      <div className="pf-body">
        <div className="pf-meta">
          <span className="wk-no">{String(index + 1).padStart(2, "0")}</span>
          <span className="pf-cat">{p.category}</span>
        </div>
        <h2 className="pf-name">{p.name}</h2>
        <p className="pf-desc">{p.desc}</p>
        <div className="wk-actions">
          {p.url && (
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="wk-link primary">
              Visit website <ArrowUpRight size={16} strokeWidth={2.4} />
            </a>
          )}
          <Link href="/contact" className="wk-link">
            Discuss a similar project <ArrowRight size={16} strokeWidth={2.4} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export default function PortfolioGrid() {
  const [filter, setFilter] = useState<FilterId>("all");
  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f.id, f.id === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.cats.includes(f.id as Category)).length])) as Record<FilterId, number>,
    []
  );
  const items = filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.cats.includes(filter));

  return (
    <main className="pf">
      <header className="pf-head">
        <Hero3D side="both" />
        <motion.p className="kicker" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.2 }}>
          <i />Our work<i />
        </motion.p>
        <h1 className="pf-title" aria-label={TITLE}>
          {TITLE.split(" ").map((w, i) => (
            <span key={i} className="w" aria-hidden="true">
              <motion.span
                className={i === TITLE.split(" ").length - 1 ? "accent" : undefined}
                initial={{ y: "110%", rotate: 4 }}
                animate={{ y: "0%", rotate: 0 }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.3 + i * 0.08 }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p className="work-sub" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.6 }}>
          Websites, applications and software we&rsquo;ve delivered for schools, businesses, organizations and
          communities — shown with real screenshots of the work.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.75 }} style={{ maxWidth: "100%" }}>
          <LayoutGroup id="pf-filters">
            <FilterTabs value={filter} onChange={setFilter} counts={counts} id="pf" />
          </LayoutGroup>
        </motion.div>
      </header>

      <LayoutGroup id="pf-grid">
        <motion.div layout className="pf-grid">
          <AnimatePresence mode="popLayout">
            {items.map((p, i) => <Card key={p.id} p={p} index={i} />)}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>

      <motion.section
        className="pf-cta"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <h2>Have a project in mind?</h2>
        <p>Tell us what you want to build — a website, an app, school software or social media — and we&rsquo;ll take it from there.</p>
        <span className="cta-wrap">
          <Link href="/contact" className="btn btn-primary hero-cta">
            Book a free consultation <ArrowRight className="arrow" size={18} strokeWidth={2.4} />
          </Link>
        </span>
      </motion.section>
    </main>
  );
}
