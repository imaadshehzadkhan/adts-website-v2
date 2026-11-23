"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { openAssistant } from "@/lib/assistant";
import AdtsMark from "@/components/brand/AdtsMark";

const PROMPT_PLACEHOLDERS = [
  "What would you like to build today?",
  "A website for my school…",
  "A mobile app for my business…",
  "School management with RFID attendance…",
  "An online store for my products…",
  "Custom software for my startup…",
];

const PROMPT_CHIPS = [
  "School website",
  "Mobile app",
  "School management (ADTENZ)",
  "E-commerce store",
  "Custom software",
  "Business website",
  "Companies you've worked with",
];

/** Brief left for the contact form to pick up (see README / contact section). */
export const BRIEF_STORAGE_KEY = "adts:brief";

/* Types a placeholder, pauses, deletes it, moves to the next one. */
function useTypewriter(lines: string[], active: boolean) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (!active) return;
    let line = 0, i = 0, deleting = false, timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const full = lines[line];
      if (!deleting) {
        i++;
        setText(full.slice(0, i));
        if (i >= full.length) { deleting = true; timer = setTimeout(tick, 1300); return; }
        timer = setTimeout(tick, 22 + Math.random() * 22);
      } else {
        i--;
        setText(full.slice(0, i));
        if (i <= 0) { deleting = false; line = (line + 1) % lines.length; timer = setTimeout(tick, 220); return; }
        timer = setTimeout(tick, 10);
      }
    };
    timer = setTimeout(tick, 350);
    return () => clearTimeout(timer);
  }, [lines, active]);
  return text;
}

function SparkIcon() {
  return (
    <span className="spark">
      {[0, 1, 2, 3, 4].map((i) => <i key={i} className={`p p${i}`} aria-hidden="true" />)}
      <AdtsMark size={26} animated />
    </span>
  );
}

export default function PromptBar({ autoFocus = false, compact = false }: { autoFocus?: boolean; compact?: boolean }) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [sent, setSent] = useState(0);
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const typed = useTypewriter(PROMPT_PLACEHOLDERS, !reduce && value === "");

  useEffect(() => { if (autoFocus) inputRef.current?.focus(); }, [autoFocus]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const brief = value.trim();
    if (!brief) return;
    setSent((n) => n + 1);
    setSending(true);
    setTimeout(() => setSending(false), 650);
    try { sessionStorage.setItem(BRIEF_STORAGE_KEY, brief); } catch { /* storage unavailable */ }
    window.dispatchEvent(new CustomEvent("adts:brief", { detail: brief }));
    // the shared ADTS Assistant answers, recommends services, or offers the enquiry form
    openAssistant({ q: brief, source: compact ? "ask_adts" : "hero_prompt" });
    setValue("");
  };

  const showChips = focused && value === "";

  return (
    <div className={`prompt-wrap${focused ? " is-focused" : ""}`}>
      {!compact && <div className="prompt-glow" aria-hidden="true" />}
      <form onSubmit={submit} role="search" aria-label="Tell us what you want to build">
        <div className={`prompt-border${focused ? " is-focused" : ""}${sending ? " is-sending" : ""}`}>
          <div className="prompt-inner">
            <SparkIcon />
            <div className="prompt-field">
              <input
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 150)}
                aria-label="Describe your project"
                placeholder={reduce ? PROMPT_PLACEHOLDERS[0] : ""}
                autoComplete="off"
                enterKeyHint="send"
              />
              {!reduce && value === "" && (
                <span className="prompt-type" aria-hidden="true">
                  {[...typed].map((c, i) => <span key={i} className="tc">{c === " " ? "\u00a0" : c}</span>)}
                  <span className="caret" />
                </span>
              )}
            </div>
            <motion.button
              type="submit"
              className={`prompt-send${value.trim() ? " is-ready" : ""}`}
              aria-label="Send"
              disabled={!value.trim()}
              animate={value.trim() ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <motion.span
                key={sent}
                initial={sent ? { y: 18, opacity: 0 } : false}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1], delay: 0.18 }}
                style={{ display: "inline-flex" }}
              >
                <ArrowUp size={20} strokeWidth={2.4} />
              </motion.span>
              {sent > 0 && (
                <motion.span
                  key={`fly-${sent}`}
                  className="fly"
                  initial={{ y: 0, opacity: 1 }}
                  animate={{ y: -34, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.55, 0, 0.8, 0.2] }}
                >
                  <ArrowUp size={20} strokeWidth={2.4} />
                </motion.span>
              )}
            </motion.button>
          </div>
        </div>
      </form>

      <AnimatePresence>
        {showChips && (
          <motion.div
            className="prompt-chips"
            initial="hidden"
            animate="show"
            exit="hidden"
            variants={{ show: { transition: { staggerChildren: 0.03 } }, hidden: {} }}
          >
            {PROMPT_CHIPS.map((c) => (
              <motion.button
                key={c}
                type="button"
                className="prompt-chip"
                variants={{ hidden: { opacity: 0, y: -8, scale: 0.94 }, show: { opacity: 1, y: 0, scale: 1 } }}
                transition={{ type: "spring", stiffness: 520, damping: 30 }}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { setValue(c); inputRef.current?.focus(); }}
              >
                <i />
                {c}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
