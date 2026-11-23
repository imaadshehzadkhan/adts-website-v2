"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  LayoutGroup,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, LayoutGrid, MousePointerClick } from "lucide-react";
import { FILTERS, HOME_FEATURED, PROJECTS, byId, type Category, type Project } from "@/lib/projects";
import { ProjectVisual } from "./Frames";

const EASE = [0.16, 1, 0.3, 1] as const;
const AUTO_MS = 6500;
type FilterId = "all" | Category;

/* ─── Filter tabs with a sliding pill ─── */
export function FilterTabs({ value, onChange, counts, id }: { value: FilterId; onChange: (f: FilterId) => void; counts: Record<FilterId, number>; id: string }) {
  return (
    <div className="wk-filters" role="radiogroup" aria-label="Filter projects">
      {FILTERS.map((f) => {
        const on = f.id === value;
        return (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={on}
            className={`wk-filter${on ? " on" : ""}`}
            onClick={() => onChange(f.id)}
          >
            {on && <motion.span layoutId={`${id}-pill`} className="wk-filter-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="wk-filter-label">{f.label}</span>
            <span className="wk-filter-count">{counts[f.id]}</span>
          </button>
        );
      })}
    </div>
  );
}

function Actions({ p }: { p: Project }) {
  return (
    <div className="wk-actions">
      {p.url && (
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="wk-link primary">
          Visit website <ArrowUpRight size={16} strokeWidth={2.4} />
        </a>
      )}
      <Link href={`/portfolio#${p.id}`} className="wk-link">
        View details <ArrowRight size={16} strokeWidth={2.4} />
      </Link>
    </div>
  );
}

/* the ADTS three-slash wipe that plays over the stage on every project change */
function SlashWipe() {
  return (
    <span className="wk-wipe" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.i
          key={i}
          className={`w${i}`}
          initial={{ left: "-30%" }}
          animate={{ left: "130%" }}
          transition={{ duration: 0.75, ease: [0.65, 0, 0.35, 1], delay: i * 0.05 }}
        />
      ))}
    </span>
  );
}

/* ─── Desktop: list + live stage ─── */
function DesktopShowcase({ items, filter }: { items: Project[]; filter: FilterId }) {
  // selection is remembered per filter; switching filter starts again at the first project
  const [sel, setSel] = useState<{ f: FilterId; i: number }>({ f: filter, i: 0 });
  const active = sel.f === filter ? sel.i : 0;
  const setActive = (fn: (a: number) => number) => setSel((s) => ({ f: filter, i: fn(s.f === filter ? s.i : 0) }));
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const fill = useTransform(progress, (v) => `scaleY(${v})`);

  useEffect(() => { progress.set(0); }, [filter, progress]);

  useEffect(() => {
    if (reduce || paused || items.length < 2) return;
    const ctrl = animate(progress, 1, {
      duration: (AUTO_MS * (1 - progress.get())) / 1000,
      ease: "linear",
      onComplete: () => { progress.set(0); setActive((a) => (a + 1) % items.length); },
    });
    return () => ctrl.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, paused, reduce, progress, items.length, filter]);

  const select = (i: number) => { if (i !== active) { progress.set(0); setActive(() => i); } };

  const rx = useMotionValue(0), ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 120, damping: 18 }), sry = useSpring(ry, { stiffness: 120, damping: 18 });

  const p = items[Math.min(active, items.length - 1)];

  return (
    <div className="wk-desktop" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="wk-list" role="tablist" aria-label="Projects" aria-orientation="vertical">
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((proj, i) => {
            const on = proj.id === p.id;
            return (
              <motion.button
                key={`${filter}-${proj.id}`}
                layout
                type="button"
                role="tab"
                id={`wk-tab-${proj.id}`}
                aria-selected={on}
                aria-controls="wk-panel"
                className={`wk-item${on ? " on" : ""}`}
                onClick={() => select(i)}
                onMouseEnter={() => select(i)}
                onFocus={() => select(i)}
                initial={{ opacity: 0, x: -24, filter: "blur(4px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: 24, filter: "blur(4px)", transition: { duration: 0.25 } }}
                transition={{ duration: 0.5, ease: EASE, delay: i * 0.07 }}
              >
                <span className="wk-rail" aria-hidden="true">
                  {on && (
                    <motion.span layoutId="wk-indicator" className="wk-indicator" transition={{ type: "spring", stiffness: 380, damping: 32 }}>
                      <motion.span className="wk-fill" style={{ transform: fill }} />
                    </motion.span>
                  )}
                </span>
                <span className="wk-no">{String(i + 1).padStart(2, "0")}</span>
                <span className="wk-text">
                  <span className="wk-name">{proj.name}</span>
                  <span className="wk-tag">{proj.tag}{proj.preview && <em>Preview</em>}</span>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.span
                        className="wk-more"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                      >
                        <span className="wk-desc">{proj.desc}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </motion.button>
            );
          })}
        </AnimatePresence>
        <motion.div layout className="wk-list-actions"><Actions p={p} /></motion.div>
      </div>

      <div
        className="wk-stage"
        id="wk-panel"
        role="tabpanel"
        aria-labelledby={`wk-tab-${p.id}`}
        onMouseMove={(e) => {
          if (reduce) return;
          const r = e.currentTarget.getBoundingClientRect();
          rx.set(((e.clientY - r.top) / r.height - 0.5) * -5);
          ry.set(((e.clientX - r.left) / r.width - 0.5) * 6);
        }}
        onMouseLeave={() => { rx.set(0); ry.set(0); }}
      >
        <div className="wk-stage-bg" aria-hidden="true">
          <svg viewBox="0 0 600 600"><circle cx="300" cy="300" r="290" fill="none" stroke="rgba(19,41,118,.16)" strokeWidth="1.2" strokeDasharray="3 9" /><circle cx="300" cy="10" r="5" fill="#2B57D9" /></svg>
        </div>

        <motion.div className="wk-tilt" style={{ rotateX: srx, rotateY: sry }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={`${filter}-${p.id}`}
              className={`wk-view ${p.visual}`}
              initial={{ opacity: 0, scale: 0.95, y: 18, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 1.03, filter: "blur(4px)", transition: { duration: 0.35, ease: [0.55, 0, 0.8, 0.2] } }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              <ProjectVisual p={p} sizes="(max-width: 1240px) 60vw, 780px" />
              <motion.span className="wk-chip a" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.3 }}>
                <i /> {p.category}
              </motion.span>
              {p.preview && (
                <motion.span className="wk-chip b" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.4 }}>
                  Preview · launching soon
                </motion.span>
              )}
            </motion.div>
          </AnimatePresence>
          {!reduce && <SlashWipe key={`wipe-${filter}-${p.id}`} />}
        </motion.div>

        <div className="wk-counter" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.b key={`${filter}-${active}`} initial={{ y: "100%" }} animate={{ y: "0%" }} exit={{ y: "-100%" }} transition={{ duration: 0.45, ease: EASE }}>
              {String(active + 1).padStart(2, "0")}
            </motion.b>
          </AnimatePresence>
          <span>/ {String(items.length).padStart(2, "0")}</span>
        </div>
      </div>
    </div>
  );
}

/* ─── Mobile: stacked cards ─── */
function MobileCards({ items, filter }: { items: Project[]; filter: FilterId }) {
  return (
    <div className="wk-cards">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((p, i) => (
          <motion.article
            key={`${filter}-${p.id}`}
            layout
            className="wk-card"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className={`wk-card-media ${p.visual}`}>
              <ProjectVisual p={p} sizes="92vw" animate={false} />
            </div>
            <div className="wk-card-body">
              <span className="wk-no">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="wk-name">{p.name}</h3>
              <span className="wk-tag">{p.category}{p.preview && <em>Preview</em>}</span>
              <p className="wk-desc">{p.desc}</p>
              <Actions p={p} />
            </div>
          </motion.article>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function WorkShowcase() {
  const [filter, setFilter] = useState<FilterId>("all");
  const items = useMemo(() => HOME_FEATURED[filter].map(byId), [filter]);
  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f.id, f.id === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.cats.includes(f.id as Category)).length])) as Record<FilterId, number>,
    []
  );

  return (
    <section id="portfolio" className="work" aria-labelledby="work-title">
      <motion.div
        className="work-head"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <p className="kicker"><i />Selected projects<i /></p>
        <h2 id="work-title" className="work-title">What We&rsquo;ve <span>Built.</span></h2>
        <p className="work-sub">
          Our work speaks for itself. Explore the websites, applications and digital solutions we&rsquo;ve built for
          businesses, institutions and communities.
        </p>
      </motion.div>

      <motion.div
        className="wk-filter-row"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.55, ease: EASE, delay: 0.1 }}
      >
        <LayoutGroup id="home-filters">
          <FilterTabs value={filter} onChange={setFilter} counts={counts} id="home" />
        </LayoutGroup>
        <p className="work-hint"><MousePointerClick size={16} /> Select a project to explore.</p>
      </motion.div>

      <DesktopShowcase items={items} filter={filter} />
      <MobileCards items={items} filter={filter} />

      <motion.div
        className="wk-seeall"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <Link href="/portfolio" className="btn btn-primary seeall-btn">
          <LayoutGrid size={18} strokeWidth={2.2} /> See all projects
          <span className="seeall-count">{PROJECTS.length}</span>
          <ArrowRight className="arrow" size={18} strokeWidth={2.4} />
        </Link>
      </motion.div>
    </section>
  );
}
