"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ── Real client testimonials go here. ─────────────────────────────────────
   Only add quotes you have permission to publish. While this list is empty the
   section shows a "client spotlight" (who we worked with + what we built) and
   never displays invented quotes.

   { client: "heritage", quote: "…", author: "Full Name", role: "Principal" } */
export const TESTIMONIALS: { client: string; quote: string; author: string; role: string }[] = [];

const CLIENTS: Record<string, { name: string; sector: string; built: string; logo: string; scale?: number }> = {
  heritage: { name: "The Heritage School", sector: "Education", built: "School website with admissions, events and campus pages", logo: "/logos/heritagelogo.png", scale: 1.25 },
  pioneer: { name: "Pioneer Institute of Learning", sector: "Education", built: "School website with notices, gallery and video introduction", logo: "/logos/pilogo.png", scale: 1.2 },
  littlebuds: { name: "Little Buds Public School", sector: "Education", built: "A modern school website for parents and students", logo: "/logos/logolbps.png" },
  mehdi: { name: "Aga Syed Ruhullah Mehdi", sector: "Public information", built: "A platform for public work, information and updates", logo: "/logos/logoagha.png" },
  arshad: { name: "Dr Syed Arshad Abbas Memorial Trust", sector: "NGO", built: "Website for programmes, camps and blood donation drives", logo: "/logos/drsyedlogo.webp" },
  marsiya: { name: "Kashmiri Marsiya", sector: "Culture & community", built: "Mobile app for Marsiya, Noha and Zakir recitations", logo: "/logos/marsiyalogo.png", scale: 1.15 },
  mohalla: { name: "Mohalla Paatshala Foundation", sector: "NGO", built: "Website for an NGO empowering children through education", logo: "/logos/mohallalogo.webp" },
  jamiatuz: { name: "Jamiatuz Zahra", sector: "Education", built: "Website presenting courses, founders and announcements", logo: "/logos/logojtz.png", scale: 1.15 },
};

const SPOTLIGHT = ["heritage", "marsiya", "mehdi", "pioneer", "arshad", "littlebuds", "mohalla", "jamiatuz"];

/* heading words rise out of a blur, one after another */
function DissolveWords({ words, from = 0 }: { words: string[]; from?: number }) {
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <motion.span
            className="tm-w"
            aria-hidden="true"
            initial={{ opacity: 0, y: "0.5em", filter: "blur(14px)" }}
            whileInView={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.1 + (from + i) * 0.08 }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </>
  );
}

export default function Testimonials() {
  const hasQuotes = TESTIMONIALS.length > 0;
  const slides = hasQuotes ? TESTIMONIALS.map((t) => ({ ...t, c: CLIENTS[t.client] })) : SPOTLIGHT.map((k) => ({ client: k, quote: "", author: "", role: "", c: CLIENTS[k] }));
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  // the card stage tilts up and settles as the section scrolls in
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "start 20%"] });
  const tilt = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [28, 0]);
  const lift = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.86, 1]);

  const go = (d: number) => { setDir(d); setI((x) => (x + d + slides.length) % slides.length); };

  useEffect(() => {
    if (reduce || paused) return;
    const t = setTimeout(() => go(1), 5200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, paused, reduce]);

  const s = slides[i];
  const neighbours = [-1, 1].map((d) => slides[(i + d + slides.length) % slides.length]);

  return (
    <section ref={sectionRef} id="testimonials" className="tm" aria-labelledby="tm-title">
      <div className="tm-bg" aria-hidden="true">
        <span className="tm-orb a" />
        <span className="tm-orb b" />
        <span className="tm-sweep" />
      </div>
      <motion.div
        className="sec-head"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <p className="kicker"><i />Client testimonials<i /></p>
        <h2 id="tm-title" className="sec-title" aria-label="Trusted by the people we build for.">
          <DissolveWords words={["Trusted", "by", "the", "people"]} />{" "}
          <span><DissolveWords words={["we", "build", "for."]} from={4} /></span>
        </h2>
        <p className="sec-sub">
          {hasQuotes ? "In their own words." : "Schools, organizations and businesses we’ve built for — and what we delivered."}
        </p>
      </motion.div>

      <motion.div className="tm-stage" style={{ rotateX: tilt, scale: lift, transformPerspective: 1400 }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        {/* faded neighbours give the carousel depth */}
        {neighbours.map((n, k) => (
          <div key={`${n.client}-${k}`} className={`tm-ghost ${k === 0 ? "l" : "r"}`} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span className="tm-ghost-logo"><img src={n.c.logo} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} /></span>
          </div>
        ))}

        <div className="tm-card-wrap" aria-live="polite">
          <AnimatePresence mode="popLayout" custom={dir} initial={false}>
            <motion.article
              key={`${s.client}-${i}`}
              className="tm-card"
              custom={dir}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: d * 60, rotate: d * 1.5, filter: "blur(6px)" }),
                center: { opacity: 1, x: 0, rotate: 0, filter: "blur(0px)" },
                exit: (d: number) => ({ opacity: 0, x: d * -60, rotate: d * -1.5, filter: "blur(6px)" }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.5, ease: EASE }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => { if (info.offset.x < -60) go(1); else if (info.offset.x > 60) go(-1); }}
            >
              <span className="tm-quote-ic" aria-hidden="true"><Quote size={18} strokeWidth={1.8} /></span>
              <div className="tm-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.c.logo}
                  alt={`${s.c.name} logo`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    transform: s.c.scale ? `scale(${s.c.scale})` : undefined,
                  }}
                />
              </div>
              {hasQuotes ? (
                <>
                  <blockquote className="tm-quote">&ldquo;{s.quote}&rdquo;</blockquote>
                  <p className="tm-author"><b>{s.author}</b>{s.role && <> · {s.role}</>}, {s.c.name}</p>
                </>
              ) : (
                <>
                  <p className="tm-sector">{s.c.sector}</p>
                  <h3 className="tm-name">{s.c.name}</h3>
                  <p className="tm-built"><span>What we built</span>{s.c.built}</p>
                </>
              )}
            </motion.article>
          </AnimatePresence>
          <span className="tm-card-glow" aria-hidden="true" />
        </div>
      </motion.div>

      <div className="tm-controls">
        <button type="button" className="tm-arrow" onClick={() => go(-1)} aria-label="Previous"><ArrowLeft size={17} strokeWidth={2} /></button>
        <div className="tm-dots" role="tablist" aria-label="Choose slide">
          {slides.map((sl, k) => (
            <button key={`${sl.client}-${k}`} type="button" role="tab" aria-selected={k === i} aria-label={sl.c.name} className={k === i ? "on" : ""} onClick={() => { setDir(k > i ? 1 : -1); setI(k); }}>
              {k === i && !reduce && !paused && <motion.span key={i} className="tm-dot-fill" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 5.2, ease: "linear" }} />}
            </button>
          ))}
        </div>
        <button type="button" className="tm-arrow" onClick={() => go(1)} aria-label="Next"><ArrowRight size={17} strokeWidth={2} /></button>
      </div>

      {!hasQuotes && (
        <p className="tm-note">
          Want to hear from them directly? <Link href="/contact">Ask us for a reference</Link>.
        </p>
      )}
    </section>
  );
}
