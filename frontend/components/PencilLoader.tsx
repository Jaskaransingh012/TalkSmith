"use client";
import { motion } from "framer-motion";

export default function PencilAILoader() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-6">
        
        {/* Pencil drawn waveform */}
        <svg width="220" height="60" viewBox="0 0 220 60">
          <motion.path
            d="M10 30 Q 30 10 50 30 T 90 30 T 130 30 T 170 30 T 210 30"
            fill="none"
            stroke="#222"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: 1.2,
              ease: "easeInOut",
              repeat: Infinity,
              repeatType: "loop",
            }}
            style={{
              filter: "url(#rough)",
            }}
          />

          {/* Pencil roughness */}
          <defs>
            <filter id="rough">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.9"
                numOctaves="2"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="1.5"
              />
            </filter>
          </defs>
        </svg>

        {/* Text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 1.6, repeat: Infinity }}
          className="font-mono text-sm text-neutral-700 tracking-wide"
        >
          analyzing interview response…
        </motion.p>
      </div>
    </div>
  );
}
