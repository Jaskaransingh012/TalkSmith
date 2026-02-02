"use client";

import { motion, AnimatePresence } from "framer-motion";
import { InterviewStatus } from "@/.next/types/Interview";
import { cn } from "@/lib/utils";

const statusConfig: Record<InterviewStatus, { text: string; color: string }> = {
  listening: { text: "Listening", color: "text-blue-600" },
  analyzing: { text: "Analyzing Response", color: "text-amber-600" },
  evaluating: { text: "Evaluating", color: "text-purple-600" },
  thinking: { text: "Processing", color: "text-graphite-600" },
  idle: { text: "Ready", color: "text-graphite-400" },
};

interface StatusIndicatorProps {
  status: InterviewStatus;
}

export function StatusIndicator({ status }: StatusIndicatorProps) {
  const config = statusConfig[status];

  return (
    <div className="flex flex-col items-center gap-2">
      <AnimatePresence mode="wait">
        <motion.div
          key={status}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          className={cn("text-sm font-mono tracking-wider", config.color)}
        >
          {status === "thinking" && (
            <span className="inline-block mr-2 animate-pulse">◈</span>
          )}
          {config.text}
        </motion.div>
      </AnimatePresence>
      
      {/* Animated underline */}
      <div className="relative w-24 h-px bg-graphite-200 overflow-hidden">
        <motion.div
          className={cn("absolute inset-y-0 left-0 bg-current", config.color)}
          initial={{ width: "0%" }}
          animate={{ width: status === "idle" ? "0%" : "100%" }}
          transition={{ duration: 1.5, ease: "linear" }}
        />
      </div>
    </div>
  );
}