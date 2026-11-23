"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { usePathname } from "next/navigation";
import PromptBar from "./PromptBar";
import AdtsMark from "@/components/brand/AdtsMark";
import { openAssistant } from "@/lib/assistant";

/* `key` is the on-page section id used for the active-link dot */
const NAV_LINKS = [
  { label: "Home", href: "/#home", key: "home" },
  { label: "About", href: "/about", key: "about" },
  { label: "Services", href: "/services", key: "services" },
  { label: "Portfolio", href: "/portfolio", key: "portfolio" },
  { label: "Products", href: "/products", key: "products" },
  { label: "Case Studies", href: "/case-studies", key: "case-studies" },
  { label: "Contact", href: "/contact", key: "contact" },
];

const EASE = [0.16, 1, 0.3, 1] as const;
const MotionLink = motion.create(Link);

/* ─── Logo: mark glides in along its slant, wordmark wipes in ─── */
function BrandLogo() {
  return (
    <Link href="/" className="brand-logo" aria-label="ADTS Technologies — Home">
      <motion.span
        style={{ position: "absolute", inset: 0 }}
        initial={{ opacity: 0, x: -14, y: 10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
      >
        <span className="mark-inner">
          <Image src="/brand/adts-mark.svg" alt="" fill unoptimized preload />
        </span>
      </motion.span>
      <motion.span
        style={{ position: "absolute", inset: 0 }}
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        animate={{ clipPath: "inset(0 0% 0 0)" }}
        transition={{ duration: 1.0, ease: EASE, delay: 0.35 }}
      >
        <Image src="/brand/adts-wordmark.svg" alt="ADTS Technologies" fill unoptimized preload />
      </motion.span>
      <span className="logo-glint" aria-hidden="true" />
    </Link>
  );
}

/* ─── Link label whose letters roll up into brand blue on hover ─── */
function RollLabel({ text }: { text: string }) {
  return (
    <span className="roll" aria-label={text}>
      {[...text].map((c, i) => (
        <span key={i} className="roll-ch" aria-hidden="true" style={{ transitionDelay: `${i * 18}ms` }}>{c}</span>
      ))}
    </span>
  );
}

/* ─── Button that leans toward the cursor ─── */
function Magnetic({ children }: { children: React.ReactNode }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });
  return (
    <motion.span
      style={{ x: sx, y: sy, display: "inline-flex" }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.22);
        y.set((e.clientY - r.top - r.height / 2) * 0.3);
      }}
      onMouseLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.span>
  );
}

/* ─── Which section is on screen (for the active-link dot) ─── */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    // home sections stay pinned while the next one slides over them, so several can be
    // "visible" at once: the one latest in the page is the one on top
    const inBand = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? inBand.add(e.target) : inBand.delete(e.target)));
        const top = [...inBand].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)).pop();
        if (top) setActive(top.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const SECTION_IDS = NAV_LINKS.map((l) => l.key);

export default function FloatingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const sectionActive = useActiveSection(SECTION_IDS);
  const pathname = usePathname();
  const route = ["about", "portfolio", "services", "products", "case-studies", "contact"].find((r) => pathname?.startsWith(`/${r}`));
  const active = route ?? (pathname === "/" ? sectionActive : "");
  const shellRef = useRef<HTMLDivElement>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  useMotionValueEvent(scrollY, "change", (y) => {
    const s = y > 24;
    setScrolled(s);
    if (!s) setAskOpen(false);
  });

  // publish the real header height so the hero video can sit directly under it
  useEffect(() => {
    const el = shellRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (window.scrollY < 24 && !menuOpen) document.documentElement.style.setProperty("--header-total", `${Math.ceil(el.offsetHeight)}px`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [menuOpen]);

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
            <nav aria-label="Primary" className="nav-links hidden xl:flex" onMouseLeave={() => setHovered(null)}>
              {NAV_LINKS.map((link, i) => {
                const id = link.key;
                return (
                  <MotionLink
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
                    <RollLabel text={link.label} />
                    {active === id && (
                      <motion.span layoutId="nav-active" className="active-dot" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                    )}
                  </MotionLink>
                );
              })}
            </nav>

            <div className="nav-actions">
              <AnimatePresence>
                {scrolled && (
                  <motion.button
                    key="ask"
                    type="button"
                    className="ask-pill"
                    onClick={() => { setAskOpen(false); openAssistant({ source: "ask_adts" }); }}
                    aria-haspopup="dialog"
                    aria-label="Ask ADTS"
                    initial={{ opacity: 0, scale: 0.85, width: 0 }}
                    animate={{ opacity: 1, scale: 1, width: "auto" }}
                    exit={{ opacity: 0, scale: 0.85, width: 0 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <AdtsMark size={18} animated />
                    <span className="ask-txt">Ask ADTS</span>
                  </motion.button>
                )}
              </AnimatePresence>

              <span className="hidden sm:inline-flex">
                <Magnetic>
                  <Link href="/contact" className="btn btn-primary nav-cta">
                    Book a consultation
                    <ArrowRight className="arrow" size={16} strokeWidth={2.4} />
                  </Link>
                </Magnetic>
              </span>

              <button
                type="button"
                className="menu-btn xl:hidden"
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
                initial={{ height: 0, opacity: 0, overflow: "hidden" }}
                animate={{ height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } }}
                exit={{ height: 0, opacity: 0, overflow: "hidden" }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <motion.div
                  initial={{ y: -10 }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: scrolled ? 0 : 0.45 }}
                  style={{ padding: scrolled ? "4px 16px 16px" : "0 24px 16px" }}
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
            className="mobile-sheet xl:hidden"
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <nav aria-label="Mobile">
              {NAV_LINKS.map((link, i) => (
                <MotionLink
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
                </MotionLink>
              ))}
            </nav>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.5 }}
              style={{ marginTop: "auto", display: "grid", gap: 14 }}
            >
              <button
                type="button"
                className="btn m-ask"
                onClick={() => { setMenuOpen(false); openAssistant({ source: "ask_adts" }); }}
                aria-haspopup="dialog"
              >
                <AdtsMark size={20} animated /> Ask ADTS a question
              </button>
              <Link href="/contact" onClick={() => setMenuOpen(false)} className="btn btn-primary" style={{ padding: "16px", fontSize: 16 }}>
                Book a consultation <ArrowRight className="arrow" size={18} />
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
