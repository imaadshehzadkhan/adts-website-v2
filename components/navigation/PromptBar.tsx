"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";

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
        if (i >= full.length) { deleting = true; timer = setTimeout(tick, 1700); return; }
        timer = setTimeout(tick, 38 + Math.random() * 40);
      } else {
        i--;
        setText(full.slice(0, i));
        if (i <= 0) { deleting = false; line = (line + 1) % lines.length; timer = setTimeout(tick, 350); return; }
        timer = setTimeout(tick, 18);
      }
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [lines, active]);
  return text;
}

function SparkIcon() {
  return (
    <motion.svg
      width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"
      animate={{ rotate: [0, 90, 90, 180], scale: [1, 0.82, 1.08, 1] }}
      transition={{ duration: 4, repeat: Infinity, ease: [0.65, 0, 0.35, 1], times: [0, 0.35, 0.55, 1] }}
      style={{ flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="spark-g" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#132976" />
          <stop offset="1" stopColor="#2B57D9" />
        </linearGradient>
      </defs>
      <path d="M12 2c.6 4.6 3.4 7.4 10 10-6.6 2.6-9.4 5.4-10 10-.6-4.6-3.4-7.4-10-10 6.6-2.6 9.4-5.4 10-10Z" fill="url(#spark-g)" />
      <path d="M19.5 2.5c.2 1.4 1 2.2 2.5 2.5-1.5.3-2.3 1.1-2.5 2.5-.2-1.4-1-2.2-2.5-2.5 1.5-.3 2.3-1.1 2.5-2.5Z" fill="#2B57D9" opacity=".7" />
    </motion.svg>
  );
}

export default function PromptBar({ autoFocus = false, compact = false }: { autoFocus?: boolean; compact?: boolean }) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const typed = useTypewriter(PROMPT_PLACEHOLDERS, !reduce && value === "");

  useEffect(() => { if (autoFocus) inputRef.current?.focus(); }, [autoFocus]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const brief = value.trim();
    if (!brief) return;
    try { sessionStorage.setItem(BRIEF_STORAGE_KEY, brief); } catch { /* storage unavailable */ }
    window.dispatchEvent(new CustomEvent("adts:brief", { detail: brief }));
    window.location.hash = "contact";
  };

  const showChips = focused && value === "";

  return (
    <div className="prompt-wrap">
      {!compact && <div className="prompt-glow" aria-hidden="true" />}
      <form onSubmit={submit} role="search" aria-label="Tell us what you want to build">
        <div className={`prompt-border${focused ? " is-focused" : ""}`}>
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
                  {typed}
                  <span className="caret" />
                </span>
              )}
            </div>
            <motion.button
              type="submit"
              className="prompt-send"
              aria-label="Send"
              disabled={!value.trim()}
              animate={value.trim() ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <ArrowUp size={20} strokeWidth={2.4} />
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
            variants={{ show: { transition: { staggerChildren: 0.045 } }, hidden: {} }}
          >
            {PROMPT_CHIPS.map((c) => (
              <motion.button
                key={c}
                type="button"
                className="prompt-chip"
                variants={{ hidden: { opacity: 0, y: -8, scale: 0.94 }, show: { opacity: 1, y: 0, scale: 1 } }}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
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
