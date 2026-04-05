'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';

interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  description?: string;
}

interface TestResult {
  id: string;
  status: string;
  input: string;
  expected: string;
  actual: string;
}

interface TestCasePanelProps {
  testCases: TestCase[];
  testResults: TestResult[];
  selectedId: string;
  onSelect: (id: string) => void;
  onStdinChange: (stdin: string) => void;
}

export default function TestCasePanel({
  testCases,
  testResults,
  selectedId,
  onSelect,
  onStdinChange,
}: TestCasePanelProps) {
  const visibleCases = testCases.filter(tc => !tc.isHidden);
  
  const getResultIcon = (testId: string) => {
    const result = testResults.find(r => r.id === testId);
    if (!result) return null;
    
    if (result.status === 'Accepted') {
      return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
    }
    return <XCircle className="w-4 h-4 text-rose-400" />;
  };

  return (
    <div className="h-full bg-zinc-950/50 p-4 overflow-y-auto">
      <div className="space-y-3">
        {visibleCases.map((testCase, index) => {
          const isSelected = selectedId === testCase.id;
          const result = testResults.find(r => r.id === testCase.id);
          
          return (
            <motion.button
              key={testCase.id}
              onClick={() => {
                onSelect(testCase.id);
                onStdinChange(testCase.input);
              }}
              whileHover={{ x: 4 }}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                isSelected 
                  ? 'bg-indigo-500/10 border-indigo-500/30' 
                  : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-zinc-500">Case {index + 1}</span>
                  {testCase.isHidden ? (
                    <EyeOff className="w-3 h-3 text-zinc-600" />
                  ) : (
                    <Eye className="w-3 h-3 text-zinc-600" />
                  )}
                </div>
                {getResultIcon(testCase.id)}
              </div>
              
              {testCase.description && (
                <p className="text-xs text-zinc-400 mb-2">{testCase.description}</p>
              )}
              
              <div className="space-y-1 text-xs font-mono">
                <div className="flex gap-2">
                  <span className="text-zinc-600">Input:</span>
                  <span className="text-zinc-300 truncate">{testCase.input}</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-zinc-600">Expected:</span>
                  <span className="text-emerald-400/80 truncate">{testCase.expectedOutput}</span>
                </div>
                {result && (
                  <div className="flex gap-2">
                    <span className="text-zinc-600">Actual:</span>
                    <span className={`truncate ${
                      result.status === 'Accepted' ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {result.actual}
                    </span>
                  </div>
                )}
              </div>
            </motion.button>
          );
        })}
        
        {testCases.some(tc => tc.isHidden) && (
          <div className="p-4 rounded-xl bg-zinc-900/30 border border-zinc-800 border-dashed">
            <div className="flex items-center gap-2 text-zinc-500">
              <EyeOff className="w-4 h-4" />
              <span className="text-xs font-mono">{testCases.filter(tc => tc.isHidden).length} hidden test cases</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}