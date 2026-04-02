"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const STATUS_MESSAGES = [
  "processing neural embeddings",
  "extracting semantic vectors",
  "scoring response clarity",
  "mapping confidence signals",
  "calibrating output weights",
  "generating feedback matrix",
];

const LOG_ENTRIES = [
  "> loading language model...",
  "> tokenizing input stream",
  "> running inference pass",
  "> scoring against rubric",
  "> finalizing analysis",
];

// --- Ripple ring ---
function RippleRing({ delay }: { delay: number }) {
  return (
    <motion.circle
      cx="0"
      cy="0"
      r="0"
      fill="none"
      stroke="rgba(99,102,241,0.4)"
      strokeWidth="1"
      initial={{ r: 0, opacity: 0.7 }}
      animate={{ r: 80, opacity: 0 }}
      transition={{
        duration: 2.5,
        delay,
        repeat: Infinity,
        ease: "easeOut",
      }}
    />
  );
}

// --- Waveform path ---
const WAVE_PATH =
  "M10 20 Q 30 5 50 20 T 90 20 T 130 20 T 170 20 T 210 20 T 240 20";

function Waveform() {
  return (
    <svg
      width="240"
      height="40"
      viewBox="0 0 240 40"
      style={{ filter: "drop-shadow(0 0 4px rgba(99,102,241,0.6))" }}
    >
      <defs>
        <filter id="roughness">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            result="noise"
          />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" />
        </filter>
      </defs>

      <motion.path
        id="wavepath"
        d={WAVE_PATH}
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        filter="url(#roughness)"
        initial={{ pathLength: 0, stroke: "#6366f1" }}
        animate={{
          pathLength: [0, 1, 0],
          stroke: ["#6366f1", "#a855f7", "#6366f1"],
        }}
        transition={{
          pathLength: { duration: 1.4, repeat: Infinity, ease: "easeInOut" },
          stroke: { duration: 3, repeat: Infinity, ease: "easeInOut" },
        }}
      />
    </svg>
  );
}

// --- Hex core ---
function HexCore() {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center"
      animate={{ rotate: 360 }}
      transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
    >
      <svg width="72" height="72" viewBox="0 0 72 72">
        <polygon
          points="36,4 64,20 64,52 36,68 8,52 8,20"
          fill="rgba(10,10,15,0.9)"
          stroke="rgba(99,102,241,0.8)"
          strokeWidth="1.5"
        />
        <polygon
          points="36,10 58,23 58,49 36,62 14,49 14,23"
          fill="none"
          stroke="rgba(168,85,247,0.3)"
          strokeWidth="0.5"
        />
      </svg>
    </motion.div>
  );
}

// --- Core icon ---
function CoreIcon() {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center"
      animate={{ scale: [0.85, 1.15, 0.85], opacity: [0.3, 1, 0.3] }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      style={{ filter: "drop-shadow(0 0 8px #6366f1)" }}
    >
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3L4 9v6l8 6 8-6V9z"
          stroke="#818cf8"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M12 3v16M4 9l8 3 8-3"
          stroke="#6366f1"
          strokeWidth="1"
          opacity="0.6"
        />
      </svg>
    </motion.div>
  );
}

// --- Orbit dot ---
function OrbitDot({
  size,
  color,
  orbitRadius,
  duration,
  reverse = false,
}: {
  size: number;
  color: string;
  orbitRadius: number;
  duration: number;
  reverse?: boolean;
}) {
  return (
    <motion.div
      className="absolute rounded-full"
      style={{
        width: size,
        height: size,
        background: color,
        boxShadow: `0 0 ${size * 2}px ${color}`,
        top: "50%",
        left: "50%",
        marginTop: -size / 2,
        marginLeft: orbitRadius - size / 2,
        transformOrigin: `-${orbitRadius - size / 2}px ${size / 2}px`,
      }}
      animate={{ rotate: reverse ? -360 : 360 }}
      transition={{ duration, repeat: Infinity, ease: "linear" }}
    />
  );
}

// --- Particle ---
type Particle = {
  id: number;
  color: string;
  size: number;
  left: string;
  bottom: string;
  duration: number;
  delay: number;
};

function Particle({ p }: { p: Particle }) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        width: p.size,
        height: p.size,
        background: p.color,
        boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
        left: p.left,
        bottom: p.bottom,
      }}
      initial={{ opacity: 0, y: 0, scale: 0.5 }}
      animate={{ opacity: [0, 1, 0], y: -60, scale: 1.2 }}
      transition={{
        duration: p.duration,
        delay: p.delay,
        ease: "easeOut",
      }}
    />
  );
}

// --- Log line ---
function LogLine({ text, active }: { text: string; active: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="font-mono text-[10px] tracking-[0.05em] whitespace-nowrap overflow-hidden"
      style={{ color: active ? "rgba(165,180,252,0.7)" : "rgba(99,102,241,0.35)" }}
    >
      {text}
      {active && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse" }}
        >
          |
        </motion.span>
      )}
    </motion.div>
  );
}

// --- Main Loader ---
export default function BattleAILoader() {
  const [statusIndex, setStatusIndex] = useState(0);
  const [logs, setLogs] = useState<string[]>([LOG_ENTRIES[0]]);
  const [logIndex, setLogIndex] = useState(1);
  const [particles, setParticles] = useState<Particle[]>([]);
  const particleId = useRef(0);

  const PARTICLE_COLORS = ["#6366f1", "#a855f7", "#818cf8", "#c4b5fd"];

  // Status cycling
  useEffect(() => {
    const id = setInterval(() => {
      setStatusIndex((i) => (i + 1) % STATUS_MESSAGES.length);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  // Log cycling
  useEffect(() => {
    const id = setInterval(() => {
      setLogIndex((li) => {
        const next = li % LOG_ENTRIES.length;
        setLogs((prev) => {
          const updated = [...prev, LOG_ENTRIES[next]];
          return updated.slice(-3);
        });
        return next + 1;
      });
    }, 1800);
    return () => clearInterval(id);
  }, []);

  // Particles
  useEffect(() => {
    const spawn = () => {
      const id = particleId.current++;
      const p: Particle = {
        id,
        color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
        size: 2 + Math.random() * 3,
        left: `${20 + Math.random() * 60}%`,
        bottom: `${20 + Math.random() * 30}%`,
        duration: 1.8 + Math.random() * 1.5,
        delay: Math.random() * 0.3,
      };
      setParticles((prev) => [...prev.slice(-20), p]);
      setTimeout(() => {
        setParticles((prev) => prev.filter((x) => x.id !== id));
      }, 3500);
    };

    const interval = setInterval(spawn, 280);
    for (let i = 0; i < 6; i++) setTimeout(spawn, i * 120);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
      style={{ background: "#0a0a0f" }}
    >
      {/* Grid background */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(99,102,241,0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,102,241,0.07) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Scanline */}
      <motion.div
        className="absolute left-0 right-0 h-[2px] pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(99,102,241,0.4), transparent)",
        }}
        animate={{ y: ["-100%", "400%"] }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      />

      {/* Corner brackets */}
      {[
        { corner: "tl", style: { top: 20, left: 20 } },
        { corner: "tr", style: { top: 20, right: 20, transform: "scaleX(-1)" } },
        { corner: "bl", style: { bottom: 20, left: 20, transform: "scaleY(-1)" } },
        { corner: "br", style: { bottom: 20, right: 20, transform: "scale(-1)" } },
      ].map(({ corner, style }) => (
        <div key={corner} className="absolute w-10 h-10" style={style}>
          <div
            className="absolute w-[2px] h-full rounded-full"
            style={{ background: "#6366f1" }}
          />
          <div
            className="absolute w-full h-[2px] rounded-full"
            style={{ background: "#6366f1" }}
          />
        </div>
      ))}

      {/* Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((p) => (
          <Particle key={p.id} p={p} />
        ))}
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Orbit system */}
        <div className="relative w-[180px] h-[180px]">
          {/* Ripple SVG */}
          <svg
            className="absolute"
            style={{ top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 200, height: 200, overflow: "visible" }}
            viewBox="-100 -100 200 200"
          >
            <RippleRing delay={0} />
            <RippleRing delay={0.8} />
            <RippleRing delay={1.6} />
          </svg>

          {/* Orbit rings */}
          {[
            { size: 180, color: "rgba(99,102,241,0.3)", duration: 6 },
            { size: 140, color: "rgba(168,85,247,0.3)", duration: 4, reverse: true },
            { size: 100, color: "rgba(99,102,241,0.2)", duration: 3 },
          ].map(({ size, color, duration, reverse }, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: size,
                height: size,
                border: `1px solid ${color}`,
                top: "50%",
                left: "50%",
                marginTop: -size / 2,
                marginLeft: -size / 2,
              }}
              animate={{ rotate: reverse ? -360 : 360 }}
              transition={{ duration, repeat: Infinity, ease: "linear" }}
            />
          ))}

          {/* Orbit dots */}
          <OrbitDot size={8} color="#6366f1" orbitRadius={90} duration={6} />
          <OrbitDot size={6} color="#a855f7" orbitRadius={70} duration={4} reverse />

          {/* Core */}
          <div className="absolute inset-0">
            <HexCore />
            <CoreIcon />
          </div>
        </div>

        {/* Waveform */}
        <Waveform />

        {/* Text block */}
        <div className="flex flex-col items-center gap-2.5">
          {/* Main label with glitch */}
          <motion.div
            className="font-mono text-[12px] tracking-[0.2em] uppercase"
            style={{ color: "#a5b4fc" }}
            animate={{
              clipPath: [
                "none",
                "none",
                "none",
                "none",
                "none",
                "inset(30% 0 40% 0)",
                "inset(60% 0 20% 0)",
                "inset(10% 0 70% 0)",
                "none",
              ],
              x: [0, 0, 0, 0, 0, -3, 3, -2, 0],
            }}
            transition={{ duration: 4, repeat: Infinity, times: [0,0.85,0.88,0.91,0.93,0.95,0.97,0.99,1] }}
          >
            analyzing interview response
          </motion.div>

          {/* Status line */}
          <div className="flex items-center gap-2" style={{ color: "rgba(99,102,241,0.6)" }}>
            <motion.div
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: "#6366f1" }}
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
            />
            <AnimatePresence mode="wait">
              <motion.span
                key={statusIndex}
                className="font-mono text-[11px]"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.3 }}
              >
                {STATUS_MESSAGES[statusIndex]}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* Progress bar */}
          <div
            className="w-[220px] h-[2px] rounded-full overflow-hidden"
            style={{ background: "rgba(99,102,241,0.15)" }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{
                background: "linear-gradient(90deg, #6366f1, #a855f7)",
                transformOrigin: "left",
              }}
              animate={{ scaleX: [0, 1, 0], x: ["0%", "0%", "100%"] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>

          {/* Log lines */}
          <div className="flex flex-col gap-[3px] w-[220px]">
            <AnimatePresence>
              {logs.map((log, i) => (
                <LogLine
                  key={log + i}
                  text={log}
                  active={i === logs.length - 1}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}