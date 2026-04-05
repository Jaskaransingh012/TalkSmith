'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, AlertCircle, CheckCircle2, XCircle, Clock, Database } from 'lucide-react';

interface TestResult {
  id: string;
  status: string;
  input: string;
  expected: string;
  actual: string;
  executionTime?: string;
}

interface OutputConsoleProps {
  output: string;
  loading: boolean;
  testResults: TestResult[];
  selectedTestCase: string;
}

export default function OutputConsole({
  output,
  loading,
  testResults,
  selectedTestCase,
}: OutputConsoleProps) {
  const selectedResult = testResults.find(r => r.id === selectedTestCase);

  return (
    <div className="flex-1 bg-[#09090B] flex flex-col min-h-[300px]">
      {/* Console Header */}
      <div className="px-4 py-2 bg-zinc-900/50 border-b border-white/5 flex items-center gap-2">
        <Terminal className="w-4 h-4 text-zinc-500" />
        <span className="text-xs font-mono text-zinc-500 uppercase">Console Output</span>
      </div>

      {/* Output Content */}
      <div className="flex-1 p-4 font-mono text-sm overflow-y-auto">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 text-zinc-500"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-4 h-4 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full"
              />
              <span className="text-xs uppercase tracking-wider">Executing...</span>
            </motion.div>
          ) : selectedResult ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* Status Badge */}
              <div className="flex items-center gap-2">
                {selectedResult.status === 'Accepted' ? (
                  <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs">
                    <CheckCircle2 className="w-3 h-3" />
                    <span className="font-bold">{selectedResult.status}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs">
                    <XCircle className="w-3 h-3" />
                    <span className="font-bold">{selectedResult.status}</span>
                  </div>
                )}
                {selectedResult.executionTime && (
                  <div className="flex items-center gap-1 text-xs text-zinc-500">
                    <Clock className="w-3 h-3" />
                    {selectedResult.executionTime}s
                  </div>
                )}
              </div>

              {/* Comparison */}
              <div className="space-y-2">
                <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
                  <div className="text-xs text-zinc-500 mb-1 uppercase">Expected Output</div>
                  <div className="text-emerald-400/90 whitespace-pre-wrap">{selectedResult.expected}</div>
                </div>
                
                <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
                  <div className="text-xs text-zinc-500 mb-1 uppercase">Your Output</div>
                  <div className={`whitespace-pre-wrap ${
                    selectedResult.status === 'Accepted' ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {selectedResult.actual || '(empty)'}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : output ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="whitespace-pre-wrap text-zinc-300"
            >
              {output}
            </motion.div>
          ) : (
            <div className="text-zinc-600 text-xs uppercase tracking-wider">
              Run code to see output...
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Stats Bar */}
      {testResults.length > 0 && (
        <div className="px-4 py-2 bg-zinc-900/30 border-t border-white/5 flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1 text-emerald-400">
            <CheckCircle2 className="w-3 h-3" />
            {testResults.filter(r => r.status === 'Accepted').length} / {testResults.length}
          </div>
          <div className="h-3 w-px bg-zinc-800" />
          <div className="text-zinc-500 font-mono">
            {testResults.filter(r => r.status === 'Accepted').length === testResults.length 
              ? 'All test cases passed!' 
              : 'Some tests failed'}
          </div>
        </div>
      )}
    </div>
  );
}