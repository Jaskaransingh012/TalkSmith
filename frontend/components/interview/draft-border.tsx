"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface DraftBorderProps {
  children: React.ReactNode;
  className?: string;
  animate?: boolean;
  active?: boolean;
}

export function DraftBorder({ children, className, animate = false, active = false }: DraftBorderProps) {
  return (
    <div className={cn("relative", className)}>
      {/* SVG Frame for drafting effect */}
      <svg 
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ overflow: "visible" }}
      >
        <motion.rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className={cn(
            "text-graphite-300",
            active && "text-graphite-600"
          )}
          rx="2"
          initial={animate ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 1 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          style={{
            strokeDasharray: "1000",
            strokeDashoffset: "0",
            width: "100%",
            height: "100%",
          }}
        />
      </svg>
      <div className="relative z-10 p-6">{children}</div>
    </div>
  );
}