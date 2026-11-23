"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/* Every page opens at the top. Next.js only scrolls when the new page's first
   element is off-screen, and our first element is the fixed header (always on
   screen), so it never did. Back/forward and #anchor links keep their position. */
export default function ScrollToTop() {
  const pathname = usePathname();
  const fromHistory = useRef(false);
  const first = useRef(true);

  useEffect(() => {
    const onPop = () => { fromHistory.current = true; };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (fromHistory.current) { fromHistory.current = false; return; }
    if (window.location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
