"use client";

import { motion } from "framer-motion";

// Floating dashboard/laptop mockup using pure CSS/SVG — no external images
export default function DeviceMockups() {
  return (
    <div className="relative w-full h-full min-h-[500px] flex items-center justify-center">
      {/* Laptop Mockup */}
      <motion.div
        initial={{ opacity: 0, scale: 0.88, filter: "blur(12px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: "absolute", zIndex: 10 }}
        className="w-full max-w-[360px]"
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <LaptopMockup />
        </motion.div>
      </motion.div>

      {/* Phone Mockup — right-bottom */}
      <motion.div
        initial={{ opacity: 0, x: 30, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: "absolute", right: "0px", bottom: "20px", zIndex: 20 }}
      >
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        >
          <PhoneMockup />
        </motion.div>
      </motion.div>

      {/* Analytics Card — top right */}
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay: 1.1, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: "absolute", top: "10px", right: "-10px", zIndex: 30 }}
      >
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        >
          <AnalyticsCard />
        </motion.div>
      </motion.div>

      {/* Users Badge — left bottom */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 1.3, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: "absolute", left: "0px", bottom: "60px", zIndex: 30 }}
      >
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
        >
          <UsersBadge />
        </motion.div>
      </motion.div>
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────

function LaptopMockup() {
  return (
    <div
      className="rounded-2xl overflow-hidden shadow-2xl"
      style={{
        background: "#0F172A",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      {/* Browser chrome */}
      <div
        className="flex items-center gap-1.5 px-3 py-2.5"
        style={{ background: "#1E293B", borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#EF4444" }} />
        <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#F59E0B" }} />
        <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#10B981" }} />
        <div
          className="flex-1 h-5 rounded-md mx-3 flex items-center justify-center"
          style={{ background: "#0F172A" }}
        >
          <span className="text-[9px]" style={{ color: "#64748B", fontFamily: "'Inter', sans-serif" }}>
            adts.in/dashboard
          </span>
        </div>
      </div>

      {/* Dashboard UI */}
      <div className="p-4 space-y-3" style={{ background: "#0F172A" }}>
        {/* Top stats row */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Revenue", value: "₹24.5L", change: "+12%" },
            { label: "Projects", value: "48", change: "+3" },
            { label: "Clients", value: "127", change: "+8%" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl p-2.5"
              style={{ background: "#1E293B" }}
            >
              <p className="text-[8px] mb-1" style={{ color: "#64748B", fontFamily: "'Inter', sans-serif" }}>
                {stat.label}
              </p>
              <p className="text-sm font-bold" style={{ color: "#F8FAFC", fontFamily: "'Space Grotesk', sans-serif" }}>
                {stat.value}
              </p>
              <p className="text-[8px] mt-0.5" style={{ color: "#10B981", fontFamily: "'Inter', sans-serif" }}>
                {stat.change}
              </p>
            </div>
          ))}
        </div>

        {/* Chart placeholder */}
        <div className="rounded-xl p-3" style={{ background: "#1E293B" }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[9px] font-medium" style={{ color: "#F8FAFC", fontFamily: "'Space Grotesk', sans-serif" }}>
              Project Growth
            </p>
            <div
              className="text-[8px] px-2 py-0.5 rounded-full"
              style={{ background: "#0F172A", color: "#2563EB" }}
            >
              This Month
            </div>
          </div>
          <MiniBarChart />
        </div>

        {/* Recent projects */}
        <div className="space-y-1.5">
          {[
            { name: "Kashmir School ERP", status: "Live", color: "#10B981" },
            { name: "E-Commerce Platform", status: "Dev", color: "#F59E0B" },
            { name: "AI Chatbot Suite", status: "Review", color: "#2563EB" },
          ].map((p) => (
            <div
              key={p.name}
              className="flex items-center justify-between rounded-lg px-2.5 py-1.5"
              style={{ background: "#1E293B" }}
            >
              <span className="text-[9px]" style={{ color: "#CBD5E1", fontFamily: "'Inter', sans-serif" }}>
                {p.name}
              </span>
              <span
                className="text-[8px] px-1.5 py-0.5 rounded-full font-medium"
                style={{ background: `${p.color}22`, color: p.color }}
              >
                {p.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MiniBarChart() {
  const bars = [35, 52, 41, 68, 55, 72, 60, 80, 65, 88, 74, 95];
  const max = Math.max(...bars);
  return (
    <div className="flex items-end gap-1 h-10">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          className="flex-1 rounded-sm"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.6, delay: 1.2 + i * 0.04, ease: "easeOut" }}
          style={{
            originY: 1,
            height: `${(h / max) * 100}%`,
            background:
              i === bars.length - 1
                ? "#2563EB"
                : `rgba(37, 99, 235, ${0.2 + (i / bars.length) * 0.4})`,
            borderRadius: "2px",
            flex: 1,
          }}
        />
      ))}
    </div>
  );
}

function PhoneMockup() {
  return (
    <div
      className="rounded-3xl overflow-hidden shadow-xl"
      style={{
        width: "110px",
        background: "#0F172A",
        border: "1px solid rgba(255,255,255,0.1)",
        padding: "8px",
      }}
    >
      {/* Status bar */}
      <div className="flex items-center justify-between px-1 pb-1">
        <span className="text-[7px]" style={{ color: "#64748B" }}>9:41</span>
        <div className="flex gap-0.5">
          <div className="w-2 h-1 rounded-sm" style={{ background: "#10B981" }} />
          <div className="w-2 h-1 rounded-sm" style={{ background: "#64748B" }} />
        </div>
      </div>

      {/* App UI */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "#1E293B" }}>
        {/* App header */}
        <div className="p-2 pb-1" style={{ background: "#2563EB" }}>
          <p className="text-[8px] font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Kashmiri Marsiya
          </p>
          <p className="text-[6px] mt-0.5" style={{ color: "rgba(255,255,255,0.7)" }}>
            10,000+ Users
          </p>
        </div>

        {/* Song list */}
        <div className="p-2 space-y-1.5">
          {["Noha Collection", "Live Majlis", "Classics"].map((item, i) => (
            <div
              key={item}
              className="flex items-center gap-1.5 p-1.5 rounded-lg"
              style={{ background: i === 0 ? "rgba(37,99,235,0.2)" : "#0F172A" }}
            >
              <div
                className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                style={{ background: i === 0 ? "#2563EB" : "#1E293B" }}
              >
                <div
                  className="rounded-full"
                  style={{
                    width: "6px",
                    height: "6px",
                    background: i === 0 ? "white" : "#64748B",
                  }}
                />
              </div>
              <span className="text-[7px]" style={{ color: i === 0 ? "#F8FAFC" : "#64748B", fontFamily: "'Inter', sans-serif" }}>
                {item}
              </span>
            </div>
          ))}
        </div>

        {/* Player bar */}
        <div className="p-2 pt-1" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <div className="h-0.5 rounded-full mb-1.5 overflow-hidden" style={{ background: "#334155" }}>
            <div className="h-full w-2/5 rounded-full" style={{ background: "#2563EB" }} />
          </div>
          <div className="flex justify-center gap-3">
            {[14, 18, 14].map((s, i) => (
              <div
                key={i}
                className="rounded-full flex items-center justify-center"
                style={{
                  width: s,
                  height: s,
                  background: i === 1 ? "#2563EB" : "transparent",
                }}
              >
                <div
                  style={{
                    width: i === 1 ? 5 : 4,
                    height: i === 1 ? 5 : 4,
                    background: i === 1 ? "white" : "#64748B",
                    borderRadius: "1px",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AnalyticsCard() {
  return (
    <div
      className="rounded-2xl p-4 shadow-lg"
      style={{
        background: "white",
        border: "1px solid #E2E8F0",
        width: "180px",
        boxShadow: "0 8px 32px rgba(15, 23, 42, 0.1)",
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <p
          className="text-xs font-semibold"
          style={{ color: "#0F172A", fontFamily: "'Space Grotesk', sans-serif" }}
        >
          Visitor Growth
        </p>
        <div
          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
          style={{ background: "#D1FAE5", color: "#059669" }}
        >
          +24%
        </div>
      </div>
      <div className="flex items-end gap-0.5 h-12">
        {[30, 45, 38, 55, 48, 68, 72].map((h, i) => (
          <motion.div
            key={i}
            className="flex-1 rounded-sm"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.5, delay: 1.4 + i * 0.05, ease: "easeOut" }}
            style={{
              height: `${h}%`,
              background: i === 6 ? "#2563EB" : "#BFDBFE",
              borderRadius: "2px",
              transformOrigin: "bottom",
            }}
          />
        ))}
      </div>
      <p className="text-[10px] mt-2" style={{ color: "#94A3B8", fontFamily: "'Inter', sans-serif" }}>
        Last 7 days
      </p>
    </div>
  );
}

function UsersBadge() {
  return (
    <div
      className="rounded-2xl px-4 py-3 shadow-lg flex items-center gap-3"
      style={{
        background: "white",
        border: "1px solid #E2E8F0",
        boxShadow: "0 8px 32px rgba(15, 23, 42, 0.08)",
      }}
    >
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center"
        style={{ background: "#DBEAFE" }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="6" cy="5" r="2.5" fill="#2563EB" />
          <circle cx="10" cy="5" r="2.5" fill="#93C5FD" />
          <path d="M1 13c0-2.2 2.24-4 5-4s5 1.8 5 4" stroke="#2563EB" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M10 9c1.66 0 4 .9 4 3" stroke="#93C5FD" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>
      <div>
        <p
          className="text-sm font-bold"
          style={{ color: "#0F172A", fontFamily: "'Space Grotesk', sans-serif" }}
        >
          10,000+
        </p>
        <p className="text-[10px]" style={{ color: "#64748B", fontFamily: "'Inter', sans-serif" }}>
          Active users
        </p>
      </div>
    </div>
  );
}
