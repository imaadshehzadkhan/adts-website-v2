"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { CONTACT, SOCIALS } from "@/lib/site";
import { openConsentSettings } from "@/lib/consent";

const EASE = [0.16, 1, 0.3, 1] as const;

const COLS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Services",
    links: [
      { label: "Website Development", href: "/services" },
      { label: "Mobile Apps", href: "/services" },
      { label: "Custom Software", href: "/services" },
      { label: "Products", href: "/products" },
      { label: "Social Media Management", href: "/services" },
    ],
  },
  {
    title: "For schools",
    links: [
      { label: "School Websites", href: "/services#schools" },
      { label: "ADTENZ School Management", href: "/products#adtenz" },
      { label: "RFID Attendance", href: "/services#schools" },
      { label: "Social Media for Schools", href: "/services#schools" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Our Work", href: "/portfolio" },
      { label: "Case Studies", href: "/case-studies" },
      { label: "Clients", href: "/#clients" },
      { label: "FAQ", href: "/#faq" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="ft" aria-label="Site footer">
      <motion.span className="ft-line" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE }} aria-hidden="true" />

      <div className="ft-top">
        <motion.div
          className="ft-brand"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <Link href="/" className="ft-logo" aria-label="ADTS Technologies — Home">
            <Image src="/brand/adts-logo.svg" alt="ADTS Technologies" fill unoptimized />
          </Link>
          <p>Websites. Apps. Software. Digital Experiences. Built in Kashmir for schools, businesses and organizations.</p>
          <ul className="ft-contact">
            {CONTACT.email && <li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>}
            {CONTACT.phone && <li><a href={`tel:${CONTACT.phone.replace(/\s+/g, "")}`}>{CONTACT.phone}</a></li>}
            {CONTACT.location && <li>{CONTACT.location}</li>}
          </ul>
          {SOCIALS.length > 0 && (
            <div className="ft-social">
              {SOCIALS.map((s) => <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
            </div>
          )}
        </motion.div>

        {COLS.map((c, ci) => (
          <motion.nav
            key={c.title}
            className="ft-col"
            aria-label={c.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.08 + ci * 0.08 }}
          >
            <b>{c.title}</b>
            {c.links.map((l) => (
              <Link key={l.label} href={l.href} className="ft-link"><span>{l.label}</span></Link>
            ))}
          </motion.nav>
        ))}
      </div>

      {/* oversized wordmark that wipes in as you reach the end of the page */}
      <motion.div
        className="ft-word"
        aria-hidden="true"
        initial={{ clipPath: "inset(0 100% 0 0)", y: 40 }}
        whileInView={{ clipPath: "inset(0 0% 0 0)", y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 1.4, ease: EASE }}
      >
        <span className="ft-word-main">ADTS</span>
        <motion.span
          className="ft-word-sub"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
        >
          TECHNOLOGIES
        </motion.span>
      </motion.div>

      <div className="ft-bottom">
        <span>© {year} ADTS Technologies. All rights reserved.</span>
        <span className="ft-legal">
          <Link href="/privacy/">Privacy notice</Link>
          <button type="button" onClick={openConsentSettings}>Privacy settings</button>
        </span>
        <button type="button" className="ft-top-btn" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          Back to top <span><ArrowUp size={15} strokeWidth={2.6} /></span>
        </button>
      </div>
    </footer>
  );
}
