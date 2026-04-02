'use client';

import React, { useState } from 'react';
import { Terminal } from 'lucide-react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  onLanguageChange?: (lang: string) => void;
}

export default function CodeEditor({ 
  value, 
  onChange, 
  language = 'javascript', 
  onLanguageChange 
}: CodeEditorProps) {
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const lines = value.split('\n');
  const lineCount = lines.length;

  return (
    <div className="rounded-xl overflow-hidden border border-zinc-700/60 bg-zinc-900/80 backdrop-blur-sm shadow-[0_0_30px_rgba(99,102,241,0.1)]">
      {/* Editor Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-800/80 border-b border-zinc-700/60">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
          </div>
          <span className="text-xs text-zinc-400 ml-2 font-mono flex items-center gap-1">
            <Terminal className="w-3 h-3" />
            combat_terminal
          </span>
        </div>
        <div className="flex items-center gap-3">
          {onLanguageChange && (
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="bg-zinc-900/80 text-zinc-300 text-xs rounded-lg px-2 py-1 border border-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 font-mono"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="rust">Rust</option>
            </select>
          )}
          <button
            onClick={() => setShowLineNumbers(!showLineNumbers)}
            className="text-xs text-zinc-400 hover:text-zinc-200 transition font-mono"
          >
            {showLineNumbers ? 'Hide lines' : 'Show lines'}
          </button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex font-mono text-sm">
        {showLineNumbers && (
          <div className="select-none text-right py-3 pl-3 pr-2 bg-zinc-900/40 border-r border-zinc-700/60 text-zinc-600 font-mono w-12">
            {Array.from({ length: Math.max(lineCount, 1) }, (_, i) => (
              <div key={i} className="leading-6">{i + 1}</div>
            ))}
          </div>
        )}
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 bg-transparent text-zinc-200 py-3 px-4 outline-none resize-none font-mono text-sm leading-6 min-h-[280px] placeholder:text-zinc-600"
          spellCheck={false}
          placeholder="// Deploy your solution here, warrior..."
        />
      </div>

      {/* Status Bar */}
      <div className="px-4 py-1.5 bg-zinc-800/50 border-t border-zinc-700/60 text-xs text-zinc-400 flex justify-between font-mono">
        <span>UTF-8 • {language.toUpperCase()}</span>
        <span>Ln {lineCount}, Col {value.split('\n').pop()?.length || 0}</span>
      </div>
    </div>
  );
}