"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronRight, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Services", href: "#services" },
  { label: "Products", href: "#products" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

const SUGGESTED_PROMPTS = [
  "Business Software",
  "School Website",
  "Mobile App",
  "AI Assistant",
  "Digital Branding",
  "Pricing",
  "Portfolio",
];

const PLACEHOLDER_CYCLE = [
  "What would you like to build today?",
  "Need a custom mobile app?",
  "Looking for AI solutions?",
  "Want to grow your business online?",
  "Build a school management system?",
];

export default function FloatingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [activeChip, setActiveChip] = useState(0);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 40);
  });

  // Cycle placeholder text
  useEffect(() => {
    const t = setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % PLACEHOLDER_CYCLE.length);
    }, 3000);
    return () => clearInterval(t);
  }, []);

  // Cycle chip highlight
  useEffect(() => {
    const t = setInterval(() => {
      setActiveChip((i) => (i + 1) % SUGGESTED_PROMPTS.length);
    }, 2200);
    return () => clearInterval(t);
  }, []);

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 28, delay: 0.15 }}
        style={{
          position: "fixed",
          top: "16px",
          left: "50%",
          x: "-50%",
          zIndex: 1000,
          width: "calc(100% - 48px)",
          maxWidth: "1280px",
        }}
        aria-label="Primary navigation"
      >
        <motion.div
          animate={{
            paddingTop: scrolled ? "10px" : "14px",
            paddingBottom: scrolled ? "10px" : "14px",
          }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="glass rounded-2xl shadow-xl shadow-slate-200/50 px-4 md:px-6"
          style={{ border: "1px solid rgba(226, 232, 240, 0.8)" }}
        >
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <motion.a
              href="#home"
              className="flex items-center gap-2 flex-shrink-0"
              whileHover={{ scale: 1.02 }}
              aria-label="ADTS Technologies home"
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                style={{ background: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)" }}
              >
                AD
              </div>
              <span
                className="hidden sm:block font-semibold text-sm tracking-tight"
                style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#0F172A" }}
              >
                ADTS<span style={{ color: "#2563EB" }}>.</span>
              </span>
            </motion.a>

            {/* AI Search Prompt — Center */}
            <div className="flex-1 max-w-md hidden md:block">
              <div
                className="relative flex flex-col items-center gap-1.5"
              >
                {/* Input pill */}
                <div
                  className="w-full flex items-center gap-2 px-4 py-2 rounded-full cursor-text group"
                  style={{
                    background: "rgba(248, 250, 252, 0.9)",
                    border: "1px solid #E2E8F0",
                    transition: "all 0.2s ease",
                  }}
                  role="search"
                  aria-label="AI-powered search prompt"
                >
                  <Sparkles
                    size={14}
                    strokeWidth={1.5}
                    style={{ color: "#2563EB", flexShrink: 0 }}
                  />
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={placeholderIdx}
                      initial={{ opacity: 0, y: 4, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -4, filter: "blur(4px)" }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      className="text-xs flex-1 select-none"
                      style={{ color: "#94A3B8", fontFamily: "'Inter', sans-serif" }}
                    >
                      {PLACEHOLDER_CYCLE[placeholderIdx]}
                    </motion.span>
                  </AnimatePresence>
                  <ChevronRight size={12} strokeWidth={1.5} style={{ color: "#CBD5E1", flexShrink: 0 }} />
                </div>

                {/* Suggested chips */}
                <div className="flex items-center gap-1 flex-wrap justify-center">
                  {SUGGESTED_PROMPTS.map((chip, i) => (
                    <motion.button
                      key={chip}
                      animate={{
                        backgroundColor: activeChip === i ? "#DBEAFE" : "rgba(248, 250, 252, 0)",
                        color: activeChip === i ? "#2563EB" : "#94A3B8",
                        borderColor: activeChip === i ? "#BFDBFE" : "#E2E8F0",
                      }}
                      transition={{ duration: 0.3 }}
                      className="text-[10px] px-2 py-0.5 rounded-full border font-medium"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                      aria-label={`Search for ${chip}`}
                    >
                      {chip}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — Nav links + CTA */}
            <div className="hidden lg:flex items-center gap-6 flex-shrink-0">
              {NAV_LINKS.map((link) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  whileHover={{ color: "#2563EB" }}
                  className="text-sm font-medium transition-colors"
                  style={{
                    color: "#475569",
                    fontFamily: "'Inter', sans-serif",
                    textDecoration: "none",
                  }}
                >
                  {link.label}
                </motion.a>
              ))}
            </div>

            <motion.a
              href="#contact"
              className="btn-primary hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold flex-shrink-0"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              aria-label="Book a consultation with ADTS Technologies"
            >
              Book Consultation
              <ChevronRight size={14} strokeWidth={2} />
            </motion.a>

            {/* Mobile menu toggle */}
            <button
              className="lg:hidden flex items-center justify-center w-9 h-9 rounded-xl"
              style={{ background: "#F8FAFC", border: "1px solid #E2E8F0" }}
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={16} style={{ color: "#0F172A" }} /> : <Menu size={16} style={{ color: "#0F172A" }} />}
            </button>
          </div>
        </motion.div>

        {/* Mobile menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="glass mt-2 rounded-2xl p-4 shadow-xl shadow-slate-200/50"
              style={{ border: "1px solid rgba(226, 232, 240, 0.8)" }}
            >
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-sm font-medium transition-colors hover:bg-slate-50"
                    style={{ color: "#0F172A", fontFamily: "'Inter', sans-serif", textDecoration: "none" }}
                  >
                    {link.label}
                  </a>
                ))}
                <div className="mt-2 pt-2" style={{ borderTop: "1px solid #E2E8F0" }}>
                  <a
                    href="#contact"
                    onClick={() => setMenuOpen(false)}
                    className="btn-primary flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold"
                    style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    Book Consultation <ChevronRight size={14} />
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  );
}
