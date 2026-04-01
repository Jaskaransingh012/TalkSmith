'use client';
import { useState } from "react";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  onLanguageChange?: (lang: string) => void;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ value, onChange, language = 'javascript', onLanguageChange }) => {
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const lines = value.split('\n');
  const lineCount = lines.length;

  return (
    <div className="rounded-xl overflow-hidden border border-gray-700/60 bg-gray-900/80 backdrop-blur-sm shadow-2xl">
      {/* Editor Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-800/80 border-b border-gray-700/60">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
          </div>
          <span className="text-xs text-gray-400 ml-2 font-mono">code_editor</span>
        </div>
        <div className="flex items-center gap-3">
          {onLanguageChange && (
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="bg-gray-900/80 text-gray-300 text-xs rounded-lg px-2 py-1 border border-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          )}
          <button
            onClick={() => setShowLineNumbers(!showLineNumbers)}
            className="text-xs text-gray-400 hover:text-gray-200 transition"
          >
            {showLineNumbers ? 'Hide lines' : 'Show lines'}
          </button>
        </div>
      </div>
      {/* Editor Area with Line Numbers */}
      <div className="flex font-mono text-sm">
        {showLineNumbers && (
          <div className="select-none text-right py-3 pl-3 pr-2 bg-gray-900/40 border-r border-gray-700/60 text-gray-500">
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i} className="leading-6">{i + 1}</div>
            ))}
          </div>
        )}
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 bg-transparent text-gray-200 py-3 px-4 outline-none resize-none font-mono text-sm leading-6 min-h-[280px]"
          spellCheck={false}
          placeholder="// Write your solution here..."
        />
      </div>
      {/* Status Bar */}
      <div className="px-4 py-1.5 bg-gray-800/50 border-t border-gray-700/60 text-xs text-gray-400 flex justify-between">
        <span>UTF-8 • {language.toUpperCase()}</span>
        <span>Ln {lineCount}, Col {value.split('\n').pop()?.length || 0}</span>
      </div>
    </div>
  );
};

export default CodeEditor;