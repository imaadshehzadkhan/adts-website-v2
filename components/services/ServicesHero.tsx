"use client";

import Hero3D from "@/components/motion/Hero3D";
import { motion } from "framer-motion";
import { Code2, Globe, Megaphone, Smartphone } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;
const TITLE = "Our Services.";

const SERVICES = [
  { Icon: Globe, t: "Websites", d: "Modern, mobile-friendly sites for schools, businesses and NGOs.", href: "#services" },
  { Icon: Code2, t: "Custom software", d: "Systems like ADTENZ that run the day to day.", href: "#schools" },
  { Icon: Smartphone, t: "Mobile apps", d: "Android and iOS apps, designed and built end to end.", href: "#services" },
  { Icon: Megaphone, t: "Social media", d: "Reels, posts, event coverage and branding.", href: "#schools" },
];

export default function ServicesHero() {
  return (
    <header className="pr-hero sh-hero">
      <Hero3D side="both" />
      <span className="pr-orb a" aria-hidden="true" />
      <span className="pr-orb b" aria-hidden="true" />
      <motion.p className="kicker" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}>
        <i />What we do<i />
      </motion.p>
      <h1 className="cs-title" aria-label={TITLE}>
        {[...TITLE].map((ch, i) => (
          <span key={i} className="cs-ch" aria-hidden="true">
            <motion.span initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 + i * 0.035 }}>
              {ch === " " ? " " : ch}
            </motion.span>
          </span>
        ))}
      </h1>
      <motion.p className="sec-sub" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.55 }}>
        Everything a school, business or NGO needs to grow online — designed, built and looked after by one team.
      </motion.p>
      <div className="sh-grid">
        {SERVICES.map(({ Icon, t, d, href }, i) => (
          <motion.a
            key={t}
            href={href}
            className="sh-card"
            initial={{ opacity: 0, y: 26, rotateX: 18 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.75, ease: EASE, delay: 0.7 + i * 0.09 }}
            style={{ transformPerspective: 900 }}
          >
            <span className="sh-ic"><Icon size={18} strokeWidth={1.8} /></span>
            <b>{t}</b>
            <small>{d}</small>
            <span className="sh-line" aria-hidden="true" />
          </motion.a>
        ))}
      </div>
    </header>
  );
}
