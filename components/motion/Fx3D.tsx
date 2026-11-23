"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/* Cards across the site that lean towards the pointer in 3D, with a light glare that
   follows it. One delegated listener handles them all, so the card components don't
   need to change. Uses the `rotate` property (not `transform`), so it stacks on top of
   whatever entrance animation a card already has. */
const TILT = [
  ".pk", ".tw-tile", ".hw-card", ".pf-card", ".wk-card", ".ind-card", ".ab-do-card", ".az-card",
  ".sh-card", ".ss-card", ".rf-card", ".pr-pick-card", ".cs-card", ".ct-step", ".tm-card", ".stat",
].join(", ");
const MAX = 10; // degrees

type Live = { el: HTMLElement; tx: number; ty: number; x: number; y: number; gx: number; gy: number; on: boolean };

export default function Fx3D() {
  const cursor = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  /* inner pages: each top-level section below the fold rises out of depth (tilted,
     blurred, pushed back) the first time it scrolls into view. The home page has its
     own choreography, so it's left alone. */
  useEffect(() => {
    if (pathname === "/" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let io: IntersectionObserver | null = null;
    const t = setTimeout(() => {
      const blocks = [...document.querySelectorAll<HTMLElement>("main section, main > header ~ div, .pf-grid, footer")]
        .filter((el) => !el.parentElement?.closest("section") && el.getBoundingClientRect().top > window.innerHeight * 0.9);
      io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.classList.add("fx-in");
          io?.unobserve(el);
          // hand the section back its own styles once it has landed
          setTimeout(() => el.classList.remove("fx-rv", "fx-in"), 1300);
        }
      }, { rootMargin: "0px 0px -8% 0px" });
      for (const el of blocks) { el.classList.add("fx-rv"); io.observe(el); }
    }, 350);
    return () => { clearTimeout(t); io?.disconnect(); };
  }, [pathname]);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || calm) return;
    document.documentElement.classList.add("fx-on");

    const live = new Map<HTMLElement, Live>();
    let raf = 0;
    let cx = -100, cy = -100, rx = -100, ry = -100, big = false;

    const prepare = (el: HTMLElement) => {
      if (el.dataset.fx) return;
      el.dataset.fx = "1";
      el.classList.add("fx-card");
      const glare = document.createElement("span");
      glare.className = "fx-glare";
      glare.setAttribute("aria-hidden", "true");
      el.appendChild(glare);
      const parent = el.parentElement;
      if (parent && getComputedStyle(parent).perspective === "none") parent.style.perspective = "1100px";
    };

    const loop = () => {
      raf = 0;
      let busy = false;
      for (const s of live.values()) {
        s.x += (s.tx - s.x) * 0.14;
        s.y += (s.ty - s.y) * 0.14;
        const angle = Math.hypot(s.x, s.y);
        if (!s.on && angle < 0.05) {
          s.el.style.rotate = "";
          s.el.classList.remove("fx-hot");
          live.delete(s.el);
          continue;
        }
        busy = true;
        // tilt about the axis perpendicular to the pointer offset
        s.el.style.rotate = angle ? `${(-s.y / angle).toFixed(3)} ${(s.x / angle).toFixed(3)} 0 ${angle.toFixed(2)}deg` : "";
        s.el.style.setProperty("--fx-gx", `${s.gx}%`);
        s.el.style.setProperty("--fx-gy", `${s.gy}%`);
      }
      // the glass cursor trails the pointer
      rx += (cx - rx) * 0.22;
      ry += (cy - ry) * 0.22;
      if (cursor.current) cursor.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${big ? 1.9 : 1})`;
      if (busy || Math.abs(cx - rx) > 0.3 || Math.abs(cy - ry) > 0.3) raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cx = e.clientX; cy = e.clientY;
      const target = e.target as HTMLElement | null;
      big = !!target?.closest("a, button, [role='button'], " + TILT);
      cursor.current?.classList.toggle("hide", !!target?.closest("input, textarea, select, [contenteditable]"));
      const card = target?.closest<HTMLElement>(TILT) ?? null;
      for (const s of live.values()) if (s.el !== card) { s.on = false; s.tx = 0; s.ty = 0; s.el.classList.remove("fx-hot"); }
      if (card) {
        prepare(card);
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        const s = live.get(card) ?? { el: card, tx: 0, ty: 0, x: 0, y: 0, gx: 50, gy: 50, on: true };
        s.on = true;
        s.tx = nx * MAX * 2;
        s.ty = ny * MAX * 2;
        s.gx = Math.round((nx + 0.5) * 100);
        s.gy = Math.round((ny + 0.5) * 100);
        card.classList.add("fx-hot");
        live.set(card, s);
      }
      kick();
    };
    const out = () => { cx = -100; cy = -100; for (const s of live.values()) { s.on = false; s.tx = 0; s.ty = 0; } kick(); };

    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", out);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", out);
      document.documentElement.classList.remove("fx-on");
    };
  }, []);

  return <div ref={cursor} className="fx-cursor" aria-hidden="true" />;
}
