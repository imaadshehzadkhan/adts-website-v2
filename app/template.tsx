"use client";

import { useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import AdtsMark from "@/components/brand/AdtsMark";

const EASE = [0.76, 0, 0.24, 1] as const;
let navigated = false; // the very first page shows straight away; only later navigations get the curtain

/* Between pages: three navy glass panels fold away in 3D, uncovering the new page,
   with the ADTS mark spinning out of the centre. The page itself is never wrapped in a
   transformed element, so fixed and sticky parts behave normally. */
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);
  // decided after mount (before paint) so the static HTML never contains the curtain
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- must run before the first paint of the new page
    if (navigated && !reduce && !pathname?.startsWith("/admin")) setShow(true);
    navigated = true;
  }, [pathname, reduce]);

  return (
    <>
      {children}
      {show && (
        <div className="pt" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="pt-panel"
              initial={{ rotateX: 0, y: "0%", opacity: 1 }}
              animate={{ rotateX: -75, y: "-110%", opacity: 0.4 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.12 + i * 0.07 }}
              style={{ left: `${i * 33.34}%` }}
            />
          ))}
          <motion.span
            className="pt-mark"
            initial={{ opacity: 1, scale: 1, rotateY: 0 }}
            animate={{ opacity: 0, scale: 0.4, rotateY: 180 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <AdtsMark size={56} />
          </motion.span>
        </div>
      )}
    </>
  );
}
