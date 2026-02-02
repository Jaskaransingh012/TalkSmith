"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DraftBorder } from "./draft-border";
import { RotateCcw, Clock, Code2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CodeEditorProps {
  language: string;
  starterCode?: string;
  onChange: (code: string) => void;
  readOnly?: boolean;
}

export function CodeEditor({ language, starterCode = "", onChange, readOnly }: CodeEditorProps) {
  const [code, setCode] = useState(starterCode);
  const [lines, setLines] = useState(1);

  useEffect(() => {
    setLines(code.split("\n").length);
  }, [code]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newCode = e.target.value;
    setCode(newCode);
    onChange(newCode);
  };

  const handleReset = () => {
    setCode(starterCode);
    onChange(starterCode);
  };

  return (
    <DraftBorder className="h-full flex flex-col bg-graphite-900" active={!readOnly}>
      {/* Editor Header */}
      <div className="flex items-center justify-between border-b border-graphite-700 pb-3 mb-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-graphite-400">
            <Code2 className="w-4 h-4" />
            <span className="text-xs font-mono uppercase">{language}</span>
          </div>
          
          {readOnly && (
            <span className="text-xs text-amber-500 font-mono px-2 py-0.5 border border-amber-500/30 rounded">
              Read Only
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-graphite-500 text-xs font-mono">
            <Clock className="w-3 h-3" />
            <span>00:00</span>
          </div>
          
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 text-xs text-graphite-400 hover:text-graphite-200 transition-colors font-mono group"
          >
            <RotateCcw className="w-3 h-3 group-hover:-rotate-180 transition-transform duration-300" />
            Reset
          </button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 flex overflow-hidden font-mono text-sm relative">
        {/* Line Numbers */}
        <div className="w-12 flex flex-col text-right pr-3 text-graphite-600 select-none border-r border-graphite-800 bg-graphite-900/50">
          {Array.from({ length: Math.max(lines, 10) }).map((_, i) => (
            <span key={i} className="leading-6 text-xs">
              {i + 1}
            </span>
          ))}
        </div>

        {/* Text Area */}
        <div className="flex-1 relative">
          <textarea
            value={code}
            onChange={handleChange}
            readOnly={readOnly}
            spellCheck={false}
            className={cn(
              "absolute inset-0 w-full h-full bg-transparent text-graphite-100 resize-none outline-none pl-3 leading-6 font-mono text-sm",
              "selection:bg-accent/30 selection:text-white",
              readOnly && "text-graphite-400"
            )}
            style={{ tabSize: 2 }}
          />
          
          {/* Syntax highlighting overlay (simplified) */}
          <div 
            className="absolute inset-0 pointer-events-none pl-3 leading-6 whitespace-pre opacity-30"
            aria-hidden="true"
          >
            {code}
          </div>
        </div>

        {/* Construction animation when evaluating */}
        {readOnly && (
          <motion.div
            className="absolute inset-0 bg-graphite-900/50 backdrop-blur-[1px] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="flex items-center gap-3 text-graphite-300 font-mono text-sm">
              <motion.div
                className="w-4 h-4 border-2 border-graphite-500 border-t-transparent rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
              Saving & Evaluating...
            </div>
          </motion.div>
        )}
      </div>
    </DraftBorder>
  );
}