"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  Zap,
  Building2,
  User,
  ArrowRight,
  Crown,
  Sword,
  Shield,
  Flame,
  Sparkles,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface PricingTier {
  id: string;
  name: string;
  tagline: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  highlighted?: boolean;
  technicalSpecs: string[];
  icon: React.ReactNode;
  accentColor: string;
  glowColor: string;
}

const pricingTiers: PricingTier[] = [
  {
    id: "starter",
    name: "Recruit",
    tagline: "BEGIN YOUR CAMPAIGN",
    description: "Essential tools for solo assessment missions",
    monthlyPrice: 29,
    yearlyPrice: 24,
    features: [
      "5 interviews per month",
      "Basic code evaluation",
      "Standard question library",
      "Email support",
      "Individual analytics",
    ],
    technicalSpecs: ["Single user", "Standard API", "Community support"],
    highlighted: false,
    icon: <Shield className="w-5 h-5" />,
    accentColor: "rgba(99,102,241,0.6)",
    glowColor: "rgba(99,102,241,0.15)",
  },
  {
    id: "professional",
    name: "Warlord",
    tagline: "DOMINATE THE PIPELINE",
    description: "Unlimited firepower for elite recruitment squads",
    monthlyPrice: 99,
    yearlyPrice: 79,
    features: [
      "Unlimited interviews",
      "Advanced AI evaluation",
      "Custom question sets",
      "Priority technical support",
      "Team collaboration tools",
      "Interview recordings",
      "Advanced analytics dashboard",
    ],
    technicalSpecs: ["10 team members", "Full API access", "Custom integrations", "SLA guarantee"],
    highlighted: true,
    icon: <Crown className="w-5 h-5" />,
    accentColor: "rgba(168,85,247,0.8)",
    glowColor: "rgba(168,85,247,0.2)",
  },
  {
    id: "enterprise",
    name: "Overlord",
    tagline: "TOTAL DOMINANCE",
    description: "Sovereign infrastructure for entire organizations",
    monthlyPrice: 299,
    yearlyPrice: 249,
    features: [
      "Everything in Warlord",
      "Dedicated infrastructure",
      "Custom AI model training",
      "Advanced security & SSO",
      "White-label options",
      "Dedicated success manager",
      "On-premise deployment",
    ],
    technicalSpecs: ["Unlimited seats", "Enterprise SLA", "Custom contracts", "24/7 support"],
    highlighted: false,
    icon: <Building2 className="w-5 h-5" />,
    accentColor: "rgba(251,191,36,0.7)",
    glowColor: "rgba(251,191,36,0.12)",
  },
];

const SPEC_ROWS = [
  ["Concurrent Interviews", "2", "10", "Unlimited"],
  ["Response Time (AI)", "< 3s", "< 1s", "< 500ms"],
  ["Data Retention", "30 days", "1 year", "Custom"],
  ["API Requests", "1k/day", "Unlimited", "Unlimited"],
  ["Support Response", "48h", "4h", "15min"],
  ["Uptime SLA", "99%", "99.9%", "99.99%"],
  ["Custom Model Training", "—", "—", "Included"],
];

// ─── Particle System ─────────────────────────────────────────────────────────
type Particle = {
  id: number;
  x: string;
  y: string;
  size: number;
  color: string;
  duration: number;
  delay: number;
};

function FloatingParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const id = useRef(0);

  useEffect(() => {
    const colors = ["#6366f1", "#a855f7", "#818cf8", "#c4b5fd", "#fbbf24"];
    const spawn = () => {
      const pid = id.current++;
      const p: Particle = {
        id: pid,
        x: `${Math.random() * 100}%`,
        y: `${60 + Math.random() * 40}%`,
        size: 1.5 + Math.random() * 2.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        duration: 3 + Math.random() * 3,
        delay: Math.random() * 0.5,
      };
      setParticles((prev) => [...prev.slice(-40), p]);
      setTimeout(() => setParticles((prev) => prev.filter((x) => x.id !== pid)), 6000);
    };
    const iv = setInterval(spawn, 400);
    for (let i = 0; i < 12; i++) setTimeout(spawn, i * 150);
    return () => clearInterval(iv);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            background: p.color,
            boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
          }}
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 0.8, 0], y: -120 }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

// ─── Scanline ────────────────────────────────────────────────────────────────
function Scanline() {
  return (
    <motion.div
      className="fixed left-0 right-0 h-[1px] pointer-events-none z-10"
      style={{ background: "linear-gradient(90deg, transparent, rgba(99,102,241,0.3), transparent)" }}
      animate={{ y: ["-5vh", "110vh"] }}
      transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
    />
  );
}

// ─── Pricing Card ────────────────────────────────────────────────────────────
function PricingCard({
  tier,
  isYearly,
}: {
  tier: PricingTier;
  isYearly: boolean;
}) {
  const priceRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!priceRef.current) return;
    gsap.fromTo(priceRef.current, { y: -8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" });
  }, [isYearly]);

  const price = isYearly ? tier.yearlyPrice : tier.monthlyPrice;

  return (
    <motion.div
      className="pricing-card relative flex flex-col"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      whileHover={!tier.highlighted ? { y: -6, transition: { duration: 0.25 } } : {}}
    >
      {/* Outer glow on highlighted */}
      {tier.highlighted && (
        <div
          className="absolute -inset-[1px] rounded-2xl pointer-events-none"
          style={{
            background: `linear-gradient(135deg, rgba(168,85,247,0.6), rgba(99,102,241,0.6), rgba(168,85,247,0.3))`,
            zIndex: -1,
            filter: "blur(1px)",
          }}
        />
      )}

      <div
        className={`relative flex flex-col flex-1 rounded-2xl overflow-hidden border ${
          tier.highlighted
            ? "border-purple-500/40 bg-zinc-900/90"
            : "border-white/[0.08] bg-zinc-900/60"
        } backdrop-blur-xl p-8`}
        style={{
          boxShadow: tier.highlighted
            ? `0 0 60px rgba(168,85,247,0.2), inset 0 0 40px rgba(168,85,247,0.03)`
            : "none",
        }}
      >
        {/* Highlighted badge */}
        {tier.highlighted && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-[10px] font-mono text-white tracking-widest shadow-lg shadow-purple-500/30">
              <Flame className="w-3 h-3" />
              MOST POWERFUL
            </div>
          </div>
        )}

        {/* Corner markers */}
        {["top-0 left-0", "top-0 right-0", "bottom-0 left-0", "bottom-0 right-0"].map((pos, i) => (
          <div
            key={i}
            className={`absolute ${pos} w-3 h-3 pointer-events-none`}
            style={{
              borderTop: i < 2 ? `1px solid ${tier.accentColor}` : "none",
              borderBottom: i >= 2 ? `1px solid ${tier.accentColor}` : "none",
              borderLeft: i % 2 === 0 ? `1px solid ${tier.accentColor}` : "none",
              borderRight: i % 2 !== 0 ? `1px solid ${tier.accentColor}` : "none",
            }}
          />
        ))}

        {/* Header */}
        <div className="mb-6">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg mb-4 font-mono text-[11px] tracking-wider uppercase"
            style={{ background: tier.glowColor, color: tier.accentColor, border: `1px solid ${tier.accentColor}` }}
          >
            {tier.icon}
            {tier.tagline}
          </div>
          <h3 className="text-2xl font-bold text-white tracking-tight mb-1"
            style={{ fontFamily: "'Syne', sans-serif" }}>
            {tier.name}
          </h3>
          <p className="text-sm text-zinc-400 font-light leading-relaxed">{tier.description}</p>
        </div>

        {/* Price */}
        <div className="mb-8 pb-8 border-b border-white/[0.06]">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl text-zinc-400 font-mono">$</span>
            <span
              ref={priceRef}
              className="text-5xl font-bold text-white tracking-tight"
              style={{ fontFamily: "'Syne', sans-serif" }}
            >
              {price}
            </span>
            <span className="text-sm text-zinc-500 font-mono ml-1">/mo</span>
          </div>
          {isYearly && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-2 text-xs text-zinc-500 font-mono"
            >
              ${tier.yearlyPrice * 12} billed annually &nbsp;
              <span className="text-indigo-400">Save ${(tier.monthlyPrice - tier.yearlyPrice) * 12}</span>
            </motion.div>
          )}
        </div>

        {/* Features */}
        <ul className="space-y-3.5 mb-8 flex-1">
          {tier.features.map((feature, i) => (
            <motion.li
              key={i}
              className="feature-item flex items-start gap-3 text-sm text-zinc-300"
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              <div
                className="mt-0.5 w-4 h-4 rounded flex items-center justify-center flex-shrink-0"
                style={{ background: tier.glowColor, border: `1px solid ${tier.accentColor}` }}
              >
                <Check className="w-2.5 h-2.5" style={{ color: tier.accentColor }} />
              </div>
              <span className="leading-relaxed">{feature}</span>
            </motion.li>
          ))}
        </ul>

        {/* CTA */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className={`group relative w-full py-3.5 text-sm font-mono tracking-wider rounded-xl overflow-hidden flex items-center justify-center gap-2 transition-all duration-300 ${
            tier.highlighted
              ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-[0_0_30px_rgba(99,102,241,0.4)]"
              : "border text-zinc-300 hover:text-white"
          }`}
          style={
            !tier.highlighted
              ? { borderColor: tier.accentColor, background: tier.glowColor }
              : {}
          }
        >
          {tier.id === "enterprise" ? "Contact Sales" : "Deploy Now"}
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
          {tier.highlighted && (
            <motion.div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.1), transparent)" }}
            />
          )}
        </motion.button>

        {/* Specs */}
        <div className="mt-6 pt-6 border-t border-dashed border-white/[0.06]">
          <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider mb-2">Specs</div>
          <div className="flex flex-wrap gap-1.5">
            {tier.technicalSpecs.map((spec) => (
              <span
                key={spec}
                className="text-[10px] px-2 py-1 rounded font-mono text-zinc-500"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
              >
                {spec}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function PricingPage() {
  const [isYearly, setIsYearly] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-title span",
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: 0.12, delay: 0.2 }
      );
      gsap.fromTo(
        ".hero-sub",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power2.out", delay: 0.7 }
      );
      gsap.fromTo(
        ".spec-row",
        { opacity: 0, x: -12 },
        {
          opacity: 1, x: 0, duration: 0.45, stagger: 0.05, ease: "power2.out",
          scrollTrigger: { trigger: ".spec-table", start: "top 80%" },
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="min-h-screen text-white overflow-hidden selection:bg-indigo-500/30"
      style={{ background: "#0a0a0f", fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Google Fonts */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&family=JetBrains+Mono:wght@400;500&display=swap');`}</style>

      {/* Background grid */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(99,102,241,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,102,241,0.05) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Radial hero glow */}
      <div
        className="fixed pointer-events-none"
        style={{
          top: "-20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "80vw",
          height: "60vh",
          background: "radial-gradient(ellipse, rgba(99,102,241,0.12) 0%, transparent 70%)",
        }}
      />

      <FloatingParticles />
      <Scanline />

      {/* Corner brackets */}
      {[
        { style: { top: 20, left: 20 } },
        { style: { top: 20, right: 20, transform: "scaleX(-1)" } },
        { style: { bottom: 20, left: 20, transform: "scaleY(-1)" } },
        { style: { bottom: 20, right: 20, transform: "scale(-1)" } },
      ].map(({ style }, i) => (
        <div key={i} className="fixed w-8 h-8 pointer-events-none z-20" style={style}>
          <div className="absolute w-[2px] h-full rounded-full bg-indigo-500/40" />
          <div className="absolute w-full h-[2px] rounded-full bg-indigo-500/40" />
        </div>
      ))}

      {/* ── Hero ── */}
      <section className="pt-36 pb-24 px-6 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 mb-10 font-mono text-xs text-indigo-300 tracking-widest uppercase"
          >
            <Sword className="w-3 h-3" />
            Choose Your Armament
          </motion.div>

          <div className="hero-title overflow-hidden mb-6">
            <h1
              className="text-6xl md:text-8xl font-black tracking-tight leading-[0.9]"
              style={{ fontFamily: "'Syne', sans-serif" }}
            >
              <span className="inline-block">Forge Your</span>
              <br />
              <span
                className="inline-block"
                style={{
                  background: "linear-gradient(135deg, #6366f1, #a855f7, #818cf8)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Battle Plan
              </span>
            </h1>
          </div>

          <p className="hero-sub text-lg text-zinc-400 max-w-xl mx-auto leading-relaxed font-light mb-12">
            Every tier forged for precision evaluation. Pick your rank and deploy the most powerful AI interview engine.
          </p>

          {/* Toggle */}
          <div className="hero-sub inline-flex items-center gap-1 p-1 rounded-xl border border-white/10 bg-zinc-900/80 backdrop-blur-xl">
            {["MONTHLY", "YEARLY"].map((label, i) => {
              const active = isYearly === Boolean(i);
              return (
                <button
                  key={label}
                  onClick={() => setIsYearly(Boolean(i))}
                  className="relative px-6 py-2.5 text-sm font-mono tracking-wider transition-colors duration-200 rounded-lg"
                  style={{ color: active ? "#fff" : "#71717a" }}
                >
                  {active && (
                    <motion.span
                      layoutId="billingToggle"
                      className="absolute inset-0 rounded-lg"
                      style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)" }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    {label}
                    {label === "YEARLY" && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        −20%
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Cards ── */}
      <section className="pb-24 px-6 max-w-6xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pricingTiers.map((tier) => (
            <PricingCard key={tier.id} tier={tier} isYearly={isYearly} />
          ))}
        </div>
      </section>

      {/* ── Specs Table ── */}
      <section className="py-24 px-6 relative z-10">
        <div
          className="max-w-5xl mx-auto rounded-2xl overflow-hidden border border-white/[0.07]"
          style={{ background: "rgba(255,255,255,0.02)", backdropFilter: "blur(12px)" }}
        >
          <div className="px-8 py-6 border-b border-white/[0.07] flex items-center gap-4">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <h2 className="text-lg font-bold text-white tracking-tight" style={{ fontFamily: "'Syne', sans-serif" }}>
              Technical Specifications
            </h2>
            <div className="flex-1 h-px bg-white/[0.06]" />
            <span className="text-[10px] font-mono text-zinc-600 tracking-wider">REV 2.0</span>
          </div>

          <table className="w-full spec-table">
            <thead>
              <tr className="border-b border-white/[0.05]" style={{ background: "rgba(255,255,255,0.02)" }}>
                {["Spec", "Recruit", "Warlord", "Overlord"].map((h, i) => (
                  <th
                    key={h}
                    className="py-4 px-6 font-mono text-xs tracking-widest uppercase text-left"
                    style={{
                      color: i === 2 ? "#a855f7" : "#3f3f46",
                      textAlign: i === 0 ? "left" : "center",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SPEC_ROWS.map(([spec, starter, pro, enterprise], i) => (
                <tr
                  key={spec}
                  className="spec-row border-b border-white/[0.04] last:border-0 transition-colors hover:bg-white/[0.02]"
                >
                  <td className="py-4 px-6 text-sm text-zinc-400 font-mono">{spec}</td>
                  <td className="py-4 px-6 text-center text-sm text-zinc-500 font-mono">{starter}</td>
                  <td className="py-4 px-6 text-center text-sm font-mono font-medium" style={{ color: "#a855f7" }}>{pro}</td>
                  <td className="py-4 px-6 text-center text-sm text-zinc-400 font-mono">{enterprise}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6 relative z-10 text-center">
        <div
          className="max-w-2xl mx-auto rounded-2xl p-12 border border-white/[0.07] relative overflow-hidden"
          style={{ background: "rgba(99,102,241,0.05)", backdropFilter: "blur(12px)" }}
        >
          {/* Inner glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.15) 0%, transparent 60%)" }}
          />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 mb-4 text-xs font-mono text-zinc-500 tracking-widest uppercase">
              <div className="w-8 h-px bg-zinc-700" />
              Custom Arsenal
              <div className="w-8 h-px bg-zinc-700" />
            </div>

            <h2
              className="text-4xl font-black text-white mb-4 tracking-tight"
              style={{ fontFamily: "'Syne', sans-serif" }}
            >
              Need bespoke firepower?
            </h2>
            <p className="text-zinc-400 mb-8 font-light">
              Our engineering corps crafts custom evaluation pipelines for the most demanding campaigns.
            </p>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-xl font-mono text-sm tracking-wider text-white transition-all"
              style={{
                background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
                boxShadow: "0 0 40px rgba(99,102,241,0.35)",
              }}
            >
              Contact Engineering
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/[0.06] py-10 px-6 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sword className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-mono text-xs text-zinc-600">TALKSMITH © 2024</span>
          </div>
          <div className="flex gap-6 text-xs font-mono text-zinc-600">
            {["Documentation", "API Reference", "System Status"].map((link) => (
              <span key={link} className="hover:text-zinc-300 cursor-pointer transition-colors">{link}</span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}