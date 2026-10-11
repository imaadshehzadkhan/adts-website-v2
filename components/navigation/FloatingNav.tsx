"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import PromptBar from "./PromptBar";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Products", href: "#products" },
  { label: "Contact", href: "#contact" },
];

const EASE = [0.16, 1, 0.3, 1] as const;

/* ─── Logo: mark glides in along its slant, wordmark wipes in ─── */
function BrandLogo() {
  return (
    <a href="#home" className="brand-logo" aria-label="ADTS Technologies — Home">
      <motion.span
        style={{ position: "absolute", inset: 0 }}
        initial={{ opacity: 0, x: -14, y: 10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
      >
        <Image src="/brand/adts-mark.svg" alt="" fill unoptimized preload />
      </motion.span>
      <motion.span
        style={{ position: "absolute", inset: 0 }}
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        animate={{ clipPath: "inset(0 0% 0 0)" }}
        transition={{ duration: 1.0, ease: EASE, delay: 0.35 }}
      >
        <Image src="/brand/adts-wordmark.svg" alt="ADTS Technologies" fill unoptimized preload />
      </motion.span>
    </a>
  );
}

/* ─── Which section is on screen (for the active-link dot) ─── */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const SECTION_IDS = NAV_LINKS.map((l) => l.href.slice(1));

export default function FloatingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const active = useActiveSection(SECTION_IDS);
  const shellRef = useRef<HTMLDivElement>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  useMotionValueEvent(scrollY, "change", (y) => {
    const s = y > 24;
    setScrolled(s);
    if (!s) setAskOpen(false);
  });

  // lock page scroll behind the mobile sheet
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  // close the floating prompt on Escape / outside click
  useEffect(() => {
    if (!askOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAskOpen(false);
    const onDown = (e: MouseEvent) => { if (!shellRef.current?.contains(e.target as Node)) setAskOpen(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onDown); };
  }, [askOpen]);

  return (
    <>
      <motion.header
        className="site-header"
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <div ref={shellRef} className={`nav-shell${scrolled ? " is-floating" : ""}${askOpen ? " is-open" : ""}`}>
          <div className="nav-row">
            <BrandLogo />

            {/* desktop links with a sliding hover pill + active dot */}
            <nav aria-label="Primary" className="nav-links hidden lg:flex" onMouseLeave={() => setHovered(null)}>
              {NAV_LINKS.map((link, i) => {
                const id = link.href.slice(1);
                return (
                  <motion.a
                    key={link.label}
                    href={link.href}
                    className="nav-link"
                    aria-current={active === id ? "true" : undefined}
                    onMouseEnter={() => setHovered(link.label)}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: EASE, delay: 0.3 + i * 0.05 }}
                  >
                    {hovered === link.label && (
                      <motion.span layoutId="nav-hover" className="hover-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                    )}
                    {link.label}
                    {active === id && (
                      <motion.span layoutId="nav-active" className="active-dot" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                    )}
                  </motion.a>
                );
              })}
            </nav>

            <div className="nav-actions">
              <AnimatePresence>
                {scrolled && (
                  <motion.button
                    key="ask"
                    type="button"
                    className="ask-pill hidden md:inline-flex"
                    onClick={() => setAskOpen((o) => !o)}
                    aria-expanded={askOpen}
                    initial={{ opacity: 0, scale: 0.85, width: 0 }}
                    animate={{ opacity: 1, scale: 1, width: "auto" }}
                    exit={{ opacity: 0, scale: 0.85, width: 0 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2c.6 4.6 3.4 7.4 10 10-6.6 2.6-9.4 5.4-10 10-.6-4.6-3.4-7.4-10-10 6.6-2.6 9.4-5.4 10-10Z" fill="#2B57D9" />
                    </svg>
                    Ask ADTS
                  </motion.button>
                )}
              </AnimatePresence>

              <a href="#contact" className="btn btn-primary nav-cta hidden sm:inline-flex">
                Book a consultation
                <ArrowRight className="arrow" size={16} strokeWidth={2.4} />
              </a>

              <button
                type="button"
                className="menu-btn lg:hidden"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
              >
                <motion.span animate={menuOpen ? { rotate: 45, y: 6.75 } : { rotate: 0, y: 0 }} transition={{ duration: 0.3, ease: EASE }} />
                <motion.span animate={menuOpen ? { opacity: 0, scaleX: 0.3 } : { opacity: 1, scaleX: 1 }} transition={{ duration: 0.2 }} />
                <motion.span animate={menuOpen ? { rotate: -45, y: -6.75 } : { rotate: 0, y: 0 }} transition={{ duration: 0.3, ease: EASE }} />
              </button>
            </div>
          </div>

          {/* prompt bar: full row at the top of the page, dropdown from "Ask ADTS" once floating */}
          <AnimatePresence initial={false}>
            {((!scrolled && !menuOpen) || askOpen) && (
              <motion.div
                key={scrolled ? "ask-panel" : "prompt-row"}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
                style={{ overflow: "hidden" }}
              >
                <motion.div
                  initial={{ y: -10 }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: scrolled ? 0 : 0.45 }}
                  style={{ padding: scrolled ? "4px 16px 16px" : "2px 24px 18px" }}
                >
                  <PromptBar autoFocus={scrolled && askOpen} compact={scrolled} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />
        </div>
      </motion.header>

      {/* mobile sheet */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="mobile-sheet lg:hidden"
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <nav aria-label="Mobile">
              {NAV_LINKS.map((link, i) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  className="m-link"
                  onClick={() => setMenuOpen(false)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.12 + i * 0.05 }}
                >
                  <small>0{i + 1}</small>
                  {link.label}
                </motion.a>
              ))}
            </nav>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.5 }}
              style={{ marginTop: "auto", display: "grid", gap: 14 }}
            >
              <a href="#contact" onClick={() => setMenuOpen(false)} className="btn btn-primary" style={{ padding: "16px", fontSize: 16 }}>
                Book a consultation <ArrowRight className="arrow" size={18} />
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
