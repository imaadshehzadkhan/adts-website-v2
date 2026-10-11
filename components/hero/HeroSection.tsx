"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform, MotionValue } from "framer-motion";

/* ─── SVG Visuals ────────────────────────────────────────────── */

// Business / Digital Transformation visual
function BusinessVisual() {
  return (
    <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
      {/* Grid background */}
      {[0,1,2,3,4].map(i => (
        <motion.line key={`h${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}
          x1="40" y1={60 + i * 44} x2="360" y2={60 + i * 44} stroke="rgba(26,86,219,0.1)" strokeWidth="1" />
      ))}

      {/* Growth chart bars */}
      {[30,55,42,80,65,95,78,110].map((h, i) => (
        <motion.rect key={i}
          initial={{ height: 0, y: 240 }}
          animate={{ height: h, y: 240 - h }}
          transition={{ delay: 0.2 + i * 0.1, type: "spring", stiffness: 180, damping: 18 }}
          x={55 + i * 38} width="22" rx="3"
          fill={i === 7 ? "#1a56db" : i === 5 ? "#2d6ae0" : "rgba(26,86,219,0.25)"}
        />
      ))}

      {/* Trend line */}
      <motion.polyline
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ delay: 0.4, duration: 1.2, ease: "easeOut" }}
        points="66,225 104,200 142,210 180,170 218,180 256,145 294,155 332,135"
        stroke="#1a56db" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"
      />

      {/* Dot at peak */}
      <motion.circle initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1.4, type: "spring" }}
        cx="332" cy="135" r="6" fill="#1a56db" />
      <motion.circle animate={{ scale: [1, 1.8, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 2, repeat: Infinity }}
        cx="332" cy="135" r="6" fill="#1a56db" />

      {/* Stats chips */}
      {[
        { x: 40, y: 20, label: "Growth", val: "+240%" },
        { x: 160, y: 20, label: "Clients", val: "500+" },
        { x: 280, y: 20, label: "Projects", val: "1200+" },
      ].map((c, i) => (
        <motion.g key={i} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.12 }}>
          <rect x={c.x} y={c.y} width="100" height="34" rx="6" fill="rgba(26,86,219,0.08)" />
          <text x={c.x + 10} y={c.y + 13} fontFamily="Inter, sans-serif" fontSize="9" fill="#6b9ae0" fontWeight="600">{c.label}</text>
          <text x={c.x + 10} y={c.y + 27} fontFamily="Inter, sans-serif" fontSize="14" fill="#0a1628" fontWeight="800">{c.val}</text>
        </motion.g>
      ))}

      {/* X-axis */}
      <line x1="40" y1="242" x2="360" y2="242" stroke="rgba(10,22,40,0.15)" strokeWidth="1.5" />
    </svg>
  );
}

function SchoolVisual() {
  return (
    <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
      <motion.rect initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} x="120" y="90" width="160" height="110" fill="#0a1628" rx="3" />
      <motion.rect initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} x="140" y="55" width="120" height="40" fill="#0d1f3c" rx="2" />
      <motion.line initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3, duration: 0.4 }} x1="200" y1="55" x2="200" y2="28" stroke="#1a56db" strokeWidth="2.5" />
      <motion.polygon initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} points="200,28 215,36 200,44" fill="#1a56db" />
      {[[148,108],[188,108],[228,108],[148,138],[188,138],[228,138]].map(([x,y],i) => (
        <motion.rect key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.07 }} x={x} y={y} width="20" height="18" fill="#1a3a6e" rx="2" />
      ))}
      <motion.rect initial={{ opacity: 0, scaleY: 0 }} animate={{ opacity: 1, scaleY: 1 }} transition={{ delay: 0.5 }} style={{ transformOrigin: "190px 200px" }} x="186" y="163" width="28" height="38" fill="#0f2a5e" rx="2" />
      {[70, 305, 330].map((x, i) => (
        <motion.g key={i} initial={{ opacity: 0, x: i === 0 ? -20 : 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.15 }}>
          <circle cx={x} cy={215} r="9" fill="#0a1628" />
          <line x1={x} y1="224" x2={x} y2="250" stroke="#0a1628" strokeWidth="3" />
          <line x1={x} y1="236" x2={x-10} y2="245" stroke="#0a1628" strokeWidth="2.5" />
          <line x1={x} y1="236" x2={x+10} y2="228" stroke="#0a1628" strokeWidth="2.5" />
          <rect x={x+4} y="226" width="9" height="12" rx="2" fill="#1a56db" />
          <line x1={x} y1="250" x2={x-7} y2="272" stroke="#0a1628" strokeWidth="2.5" />
          <line x1={x} y1="250" x2={x+7} y2="272" stroke="#0a1628" strokeWidth="2.5" />
        </motion.g>
      ))}
      <motion.line initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.2, duration: 1 }} x1="40" y1="274" x2="360" y2="274" stroke="#c8d6e8" strokeWidth="1" strokeDasharray="5 4" />
      {/* Floating tablet */}
      <motion.g initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: [0, -5, 0] }} transition={{ delay: 0.8, duration: 2.5, repeat: Infinity }}>
        <rect x="295" y="95" width="58" height="42" rx="4" fill="#0a1628" />
        <rect x="299" y="99" width="50" height="32" rx="2" fill="#1a3a6e" />
        <line x1="305" y1="106" x2="343" y2="106" stroke="#4a80d0" strokeWidth="1.5" />
        <line x1="305" y1="113" x2="335" y2="113" stroke="#4a80d0" strokeWidth="1.5" />
        <line x1="305" y1="120" x2="340" y2="120" stroke="#4a80d0" strokeWidth="1.5" />
      </motion.g>
    </svg>
  );
}

function WebsiteVisual() {
  return (
    <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
      <motion.rect initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} x="30" y="20" width="340" height="260" rx="10" fill="#0a1628" />
      <rect x="30" y="20" width="340" height="36" rx="10" fill="#0d1f3c" />
      <rect x="30" y="44" width="340" height="12" fill="#0d1f3c" />
      <circle cx="52" cy="38" r="5" fill="#1a3a6e" /><circle cx="68" cy="38" r="5" fill="#1a3a6e" /><circle cx="84" cy="38" r="5" fill="#1a3a6e" />
      <rect x="104" y="30" width="222" height="14" rx="7" fill="#112244" />
      <circle cx="118" cy="37" r="3" fill="#1a56db" />
      <motion.rect initial={{ width: 0 }} animate={{ width: 160 }} transition={{ delay: 0.4, duration: 0.5 }} x="48" y="66" height="10" rx="5" fill="#fff" />
      <motion.rect initial={{ width: 0 }} animate={{ width: 110 }} transition={{ delay: 0.55, duration: 0.4 }} x="48" y="82" height="7" rx="3.5" fill="#4a80d0" />
      <motion.rect initial={{ width: 0 }} animate={{ width: 70 }} transition={{ delay: 0.7, duration: 0.3 }} x="48" y="96" height="14" rx="4" fill="#1a56db" />
      <rect x="38" y="56" width="324" height="62" fill="#0d1f3c" />
      {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => (
        <motion.rect key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.05 }}
          x="44" y={126 + Math.floor(i / 3) * 32} width={i%3===0?90:i%3===1?104:78} height="20" rx="3"
          fill={i%3===0?"#112244":"#0f1e3a"} />
      ))}
      <rect x="356" y="56" width="5" height="222" rx="2.5" fill="#112244" />
      <motion.rect animate={{ y: [56, 190, 56] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} x="356" y="56" width="5" height="46" rx="2.5" fill="#1a56db" />
    </svg>
  );
}

function AppVisual() {
  return (
    <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
      <motion.g initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <rect x="158" y="15" width="84" height="170" rx="13" fill="#0a1628" />
        <rect x="162" y="24" width="76" height="152" rx="8" fill="#0d1f3c" />
        <rect x="182" y="24" width="28" height="7" rx="3.5" fill="#0a1628" />
        {[0,1,2,3,4,5,6,7].map(i => (
          <motion.rect key={i} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3+i*0.07, type:"spring" }}
            x={168+(i%3)*24} y={50+Math.floor(i/3)*26} width="18" height="18" rx="4" fill={i%2===0?"#1a56db":"#112244"} />
        ))}
        <rect x="182" y="172" width="32" height="3" rx="1.5" fill="#1a3a6e" />
      </motion.g>
      <motion.g initial={{ opacity: 0, x: -28, rotate: -12 }} animate={{ opacity: 0.6, x: 0, rotate: -12 }} transition={{ delay: 0.2 }} style={{ transformOrigin:"100px 100px" }}>
        <rect x="54" y="45" width="72" height="142" rx="11" fill="#0a1628" />
        <rect x="58" y="54" width="64" height="124" rx="7" fill="#0d1f3c" />
        <rect x="72" y="54" width="24" height="6" rx="3" fill="#0a1628" />
        {[0,1,2,3].map(i=>(<rect key={i} x={64+(i%2)*32} y={72+Math.floor(i/2)*28} width="26" height="22" rx="5" fill="#112244"/>))}
        <rect x="76" y="172" width="26" height="3" rx="1.5" fill="#1a3a6e" />
      </motion.g>
      <motion.g initial={{ opacity: 0, x: 28, rotate: 12 }} animate={{ opacity: 0.6, x: 0, rotate: 12 }} transition={{ delay: 0.25 }} style={{ transformOrigin:"300px 100px" }}>
        <rect x="274" y="45" width="72" height="142" rx="11" fill="#0a1628" />
        <rect x="278" y="54" width="64" height="124" rx="7" fill="#0d1f3c" />
        <rect x="292" y="54" width="24" height="6" rx="3" fill="#0a1628" />
        {[0,1,2,3].map(i=>(<rect key={i} x={284+(i%2)*32} y={72+Math.floor(i/2)*28} width="26" height="22" rx="5" fill="#112244"/>))}
        <rect x="296" y="172" width="26" height="3" rx="1.5" fill="#1a3a6e" />
      </motion.g>
      <motion.g initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: [0,-6,0] }} transition={{ delay: 0.8, duration: 2.5, repeat: Infinity }}>
        <rect x="128" y="206" width="144" height="36" rx="8" fill="#0a1628" />
        <circle cx="148" cy="224" r="9" fill="#1a56db" />
        <rect x="165" y="216" width="88" height="7" rx="3" fill="#1a3a6e" />
        <rect x="165" y="228" width="62" height="5" rx="2.5" fill="#112244" />
      </motion.g>
    </svg>
  );
}

function SoftwareVisual() {
  return (
    <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
      <motion.rect initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} x="55" y="15" width="290" height="200" rx="8" fill="#0a1628" />
      <rect x="61" y="21" width="278" height="188" rx="5" fill="#0a1628" />
      <rect x="61" y="21" width="56" height="188" rx="5" fill="#0d1f3c" />
      {[36,60,84,108,132,156].map((y,i)=>(
        <motion.g key={i} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.15+i*0.08 }}>
          <rect x="71" y={y} width="10" height="10" rx="2" fill={i===0?"#1a56db":"#1a3a6e"} />
          <rect x="87" y={y+2} width="22" height="5" rx="2" fill="#112244" />
        </motion.g>
      ))}
      <rect x="117" y="21" width="218" height="26" rx="2" fill="#0d1f3c" />
      <rect x="126" y="28" width="78" height="8" rx="4" fill="#112244" />
      {[[0,0],[1,0],[2,0],[0,1],[1,1]].map(([col,row],i)=>(
        <motion.g key={i} initial={{ opacity:0,y:8 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.25+i*0.09 }}>
          <rect x={123+col*66} y={55+row*78} width="56" height="66" rx="4" fill="#0d1f3c" />
          <rect x={129+col*66} y={62+row*78} width="28" height="5" rx="2" fill="#1a3a6e" />
          {[0,1,2,3].map(b=>(
            <rect key={b} x={130+col*66+b*10} y={96+row*78-(b*5)} width="6" height={8+b*5} rx="1" fill={b===3?"#1a56db":"#1a3a6e"} />
          ))}
        </motion.g>
      ))}
      {[0,1,2,3].map(i=>(
        <motion.g key={i} initial={{ opacity:0,x:-5 }} animate={{ opacity:1,x:0 }} transition={{ delay:0.4+i*0.1 }}>
          <rect x="123" y={142+i*17} width="210" height="13" rx="2" fill={i%2===0?"#0d1f3c":"#091526"} />
          <rect x="129" y={145+i*17} width="38" height="5" rx="2" fill="#1a3a6e" />
          <rect x="180" y={145+i*17} width="54" height="5" rx="2" fill="#112244" />
          <rect x="247" y={145+i*17} width="34" height="5" rx="2" fill="#1a3a6e" />
        </motion.g>
      ))}
      <motion.g initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.5 }}>
        <rect x="184" y="218" width="32" height="26" rx="2" fill="#0d1f3c" />
        <rect x="153" y="242" width="94" height="8" rx="4" fill="#0d1f3c" />
      </motion.g>
    </svg>
  );
}

const SPLIT_ITEMS = [
  {
    label: "We Help Businesses Grow\nThrough Digital Transformation.",
    sub: "Empowering organizations with cutting-edge technology solutions",
    visual: <BusinessVisual />,
  },
  { label: "Transforming Schools\nThrough Technology", sub: "Smart classrooms & digital management systems", visual: <SchoolVisual /> },
  { label: "Websites",  sub: "High-performance web experiences",       visual: <WebsiteVisual /> },
  { label: "Software",  sub: "Custom business software & dashboards",  visual: <SoftwareVisual /> },
  { label: "Apps",      sub: "Native iOS & Android applications",      visual: <AppVisual /> },
];

function labelFontSize(label: string) {
  const lines = label.split("\n");
  const longest = Math.max(...lines.map(l => l.length));
  if (longest <= 8) return "clamp(56px, 10vw, 116px)";
  if (longest <= 18) return "clamp(40px, 7vw, 84px)";
  return "clamp(32px, 5.5vw, 66px)";
}

function Scene({ item, index, progress }: { item: any, index: number, progress: MotionValue<number> }) {
  const start = 0.15 + index * 0.17;
  const end = start + 0.17;
  
  const opacity = useTransform(
    progress,
    index === 4 
      ? [start, start + 0.05, 1] 
      : [start, start + 0.05, end - 0.04, end],
    index === 4 
      ? [0, 1, 1] 
      : [0, 1, 1, 0]
  );
  
  const y = useTransform(progress, [start, start + 0.05], [40, 0]);

  // Track visibility to remount SVG (so animations play correctly)
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const unsub = progress.on("change", (v) => {
      const visible = index === 4 ? (v >= start - 0.05) : (v >= start - 0.05 && v <= end);
      if (visible !== isVisible) setIsVisible(visible);
    });
    return unsub;
  }, [progress, isVisible, start, end, index]);

  return (
    <motion.div style={{ opacity, y, position: "absolute", width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "64px", alignItems: "center", pointerEvents: isVisible ? "auto" : "none" }}>
      {/* Left: label + sub */}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div style={{
          fontFamily: "'Inter', sans-serif", fontSize: "11px",
          fontWeight: 600, letterSpacing: "0.18em", color: "#6b9ae0", textTransform: "uppercase",
        }}>
          0{index + 1} — 0{SPLIT_ITEMS.length}
        </div>
        <div style={{
          fontFamily: "'Inter', sans-serif",
          fontWeight: 900,
          fontSize: labelFontSize(item.label),
          letterSpacing: "-0.04em",
          lineHeight: 0.95,
          background: "linear-gradient(135deg, #0a1628 0%, #1a56db 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          whiteSpace: "pre-line",
        }}>
          {item.label}
        </div>
        <div style={{
          fontFamily: "'Inter', sans-serif", fontSize: "15px",
          color: "#64748b", fontWeight: 400, lineHeight: 1.55, maxWidth: "320px",
        }}>
          {item.sub}
        </div>
      </div>
      
      {/* Right: visual */}
      <div style={{ width: "100%", aspectRatio: "4/3", maxHeight: "300px" }}>
        {isVisible && item.visual}
      </div>
    </motion.div>
  );
}

export default function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // ADTS Splash Scene (0.0 to 0.15)
  const adtsOpacity = useTransform(scrollYProgress, [0, 0.05, 0.10, 0.15], [0, 1, 1, 0]);
  const adtsScale = useTransform(scrollYProgress, [0, 0.15], [0.8, 1.3]);
  const adtsY = useTransform(scrollYProgress, [0, 0.15], [20, -40]);
  
  // Final CTA (0.85 to 0.95)
  const ctaOpacity = useTransform(scrollYProgress, [0.85, 0.95], [0, 1]);
  const ctaY = useTransform(scrollYProgress, [0.85, 0.95], [40, 0]);
  const ctaPointerEvents = useTransform(scrollYProgress, (v) => (v > 0.85 ? "auto" : "none")) as any;

  return (
    <section
      ref={containerRef}
      id="home"
      aria-label="Hero — ADTS Technologies"
      style={{
        position: "relative",
        height: "500vh", // The scroll track length (5 screens tall)
        background: "#fff",
      }}
    >
      {/* Sticky Viewport */}
      <div style={{
        position: "sticky",
        top: 0,
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}>
        {/* Background Grids & Glows */}
        <div aria-hidden="true" style={{
          position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none",
          backgroundImage: "radial-gradient(circle, rgba(0,0,0,0.06) 1px, transparent 1px)",
          backgroundSize: "30px 30px",
        }} />
        <div aria-hidden="true" style={{
          position: "absolute", top: "5%", right: "-5%",
          width: "600px", height: "600px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(26,86,219,0.05) 0%, transparent 70%)",
          pointerEvents: "none", zIndex: 0,
        }} />

        {/* ── Scene 1: ADTS Splash ── */}
        <motion.div style={{
          position: "absolute", inset: 0, zIndex: 5,
          display: "flex", alignItems: "center", justifyContent: "center",
          opacity: adtsOpacity, scale: adtsScale, y: adtsY, pointerEvents: "none"
        }}>
          <h1 style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 900,
            fontSize: "clamp(48px, 10vw, 120px)",
            letterSpacing: "-0.04em",
            background: "linear-gradient(135deg, #0a1628 0%, #1a56db 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textAlign: "center",
            lineHeight: 1,
            margin: 0,
          }}>
            ADTS<br />Technologies
          </h1>
        </motion.div>

        {/* ── Scene 2+: Services Splitting ── */}
        <div style={{
          position: "relative", zIndex: 10,
          width: "100%", maxWidth: "1100px",
          padding: "0 48px",
          display: "flex", alignItems: "center", justifyContent: "center",
          height: "400px",
        }}>
          {SPLIT_ITEMS.map((item, i) => (
            <Scene key={i} item={item} index={i} progress={scrollYProgress} />
          ))}
        </div>

        {/* ── Always-visible CTA buttons — centered, slightly higher ── */}
        <motion.div
          style={{
            position: "absolute",
            bottom: "56px",
            left: 0, right: 0,
            display: "flex",
            gap: "16px",
            justifyContent: "center",
            flexWrap: "wrap",
            zIndex: 20,
            opacity: ctaOpacity,
            y: ctaY,
            pointerEvents: ctaPointerEvents,
          }}
        >
          <motion.a
            href="#contact"
            whileHover={{ scale: 1.04, boxShadow: "0 10px 36px rgba(26,86,219,0.28)" }}
            whileTap={{ scale: 0.97 }}
            style={{
              display: "inline-flex", alignItems: "center", gap: "9px",
              padding: "16px 36px",
              background: "linear-gradient(135deg, #0a1628, #1a56db)",
              color: "#fff",
              fontFamily: "'Inter', sans-serif",
              fontWeight: 700, fontSize: "15px",
              borderRadius: "9px", textDecoration: "none",
              letterSpacing: "0.01em",
              boxShadow: "0 4px 20px rgba(26,86,219,0.22)",
            }}
          >
            Book a Free Consultation →
          </motion.a>
          <motion.a
            href="#portfolio"
            whileHover={{ background: "rgba(26,86,219,0.04)", scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            style={{
              display: "inline-flex", alignItems: "center", gap: "9px",
              padding: "16px 36px",
              background: "#fff", color: "#0a1628",
              fontFamily: "'Inter', sans-serif",
              fontWeight: 700, fontSize: "15px",
              borderRadius: "9px", textDecoration: "none",
              border: "1.5px solid rgba(26,86,219,0.22)",
              letterSpacing: "0.01em",
            }}
          >
            Watch Our Portfolio
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
