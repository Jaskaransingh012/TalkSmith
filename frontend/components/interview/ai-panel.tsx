"use client";

import { motion, AnimatePresence } from "framer-motion";
import { DraftBorder } from "./draft-border";
import { StatusIndicator } from "./status-indicator";
import { InterviewStatus } from "@/.next/types/Interview";
import { Mic } from "lucide-react";

interface AIPanelProps {
  status: InterviewStatus;
  isSpeaking: boolean;
}

export function AIPanel({ status, isSpeaking }: AIPanelProps) {
  return (
    <div className="h-full flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-medium text-graphite-600 tracking-wider uppercase">
          Interviewer
        </h2>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs text-graphite-500">System Active</span>
        </div>
      </div>

      {/* Video Frame */}
      <DraftBorder 
        className="flex-1 flex flex-col items-center justify-center bg-graphite-50/30"
        animate={true}
        active={isSpeaking}
      >
        <div className="relative w-48 h-48 mb-8">
          {/* AI Avatar / Waveform Container */}
          <div className="absolute inset-0 flex items-center justify-center">
            {isSpeaking ? (
              <div className="flex items-end gap-1 h-16">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 bg-graphite-600"
                    animate={{
                      height: [8, 32, 8],
                    }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: i * 0.1,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="w-24 h-24 rounded-full border border-graphite-300 flex items-center justify-center bg-white">
                <Mic className="w-8 h-8 text-graphite-400" />
              </div>
            )}
          </div>
          
          {/* Construction lines when thinking */}
          {status === "thinking" && (
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 200">
              <motion.circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-graphite-300"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </svg>
          )}
        </div>

        {/* Status */}
        <StatusIndicator status={status} />
      </DraftBorder>

      {/* Metrics Preview */}
      <div className="space-y-3 px-2">
        <div className="flex justify-between text-xs text-graphite-500 uppercase tracking-wider">
          <span>Session Duration</span>
          <span>00:14:32</span>
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-graphite-300 to-transparent" />
      </div>
    </div>
  );
}