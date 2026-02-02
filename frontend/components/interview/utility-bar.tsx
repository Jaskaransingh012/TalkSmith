"use client";

import { Mic, MicOff, Video, VideoOff, Pause, Square, Settings } from "lucide-react";
import { motion } from "framer-motion";

interface UtilityBarProps {
  isMicOn: boolean;
  isCameraOn: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onPause: () => void;
  onEnd: () => void;
}

export function UtilityBar({
  isMicOn,
  isCameraOn,
  onToggleMic,
  onToggleCamera,
  onPause,
  onEnd,
}: UtilityBarProps) {
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 px-6 py-3 bg-white/90 backdrop-blur-sm border border-graphite-200 rounded-sm shadow-lg shadow-graphite-900/5">
      <ControlButton
        active={isMicOn}
        onClick={onToggleMic}
        icon={isMicOn ? Mic : MicOff}
        label={isMicOn ? "Mute" : "Unmute"}
      />
      
      <ControlButton
        active={isCameraOn}
        onClick={onToggleCamera}
        icon={isCameraOn ? Video : VideoOff}
        label={isCameraOn ? "Hide" : "Show"}
      />
      
      <div className="w-px h-6 bg-graphite-200 mx-2" />
      
      <ControlButton
        active={false}
        onClick={onPause}
        icon={Pause}
        label="Pause"
        variant="secondary"
      />
      
      <ControlButton
        active={false}
        onClick={onEnd}
        icon={Square}
        label="End"
        variant="danger"
        className="text-red-600 hover:text-red-700 hover:border-red-200"
      />
    </div>
  );
}

interface ControlButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ElementType;
  label: string;
  variant?: "default" | "secondary" | "danger";
  className?: string;
}

function ControlButton({ active, onClick, icon: Icon, label, variant = "default", className }: ControlButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`
        group relative flex flex-col items-center gap-1.5 px-4 py-2 rounded-sm border transition-all duration-200
        ${active 
          ? "border-graphite-800 bg-graphite-50 text-graphite-900" 
          : "border-graphite-200 text-graphite-500 hover:border-graphite-400 hover:text-graphite-700"
        }
        ${variant === "danger" ? "border-red-200 text-red-600 hover:bg-red-50" : ""}
        ${className}
      `}
    >
      <Icon className="w-5 h-5" />
      <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
      
      {/* Draft stroke animation on hover */}
      <motion.div
        className="absolute inset-0 border border-current opacity-0 group-hover:opacity-100 pointer-events-none"
        initial={{ pathLength: 0 }}
        whileHover={{ pathLength: 1 }}
        transition={{ duration: 0.3 }}
      />
    </motion.button>
  );
}