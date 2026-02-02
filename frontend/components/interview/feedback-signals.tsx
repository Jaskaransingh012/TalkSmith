"use client";

import { motion } from "framer-motion";
import { FeedbackMetrics } from "@/.next/types/Interview";

interface FeedbackSignalsProps {
  metrics: FeedbackMetrics;
}

export function FeedbackSignals({ metrics }: FeedbackSignalsProps) {
  const bars = [
    { label: "Clarity", value: metrics.clarity, color: "bg-blue-500" },
    { label: "Confidence", value: metrics.confidence, color: "bg-emerald-500" },
    { label: "Structure", value: metrics.structure, color: "bg-violet-500" },
  ];

  return (
    <div className="space-y-3 px-1">
      <div className="text-xs font-mono text-graphite-400 uppercase tracking-wider mb-2">
        Live Analysis
      </div>
      <div className="flex gap-6">
        {bars.map((bar) => (
          <div key={bar.label} className="flex-1 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-graphite-600 font-medium">{bar.label}</span>
              <span className="text-graphite-400 font-mono">{bar.value}%</span>
            </div>
            <div className="h-0.5 w-full bg-graphite-200 relative overflow-hidden">
              <motion.div
                className={`absolute inset-y-0 left-0 ${bar.color}`}
                initial={{ width: 0 }}
                animate={{ width: `${bar.value}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}