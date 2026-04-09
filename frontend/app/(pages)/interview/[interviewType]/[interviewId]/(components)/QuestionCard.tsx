'use client';

import { Interview, Question } from '@/types/interview';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import VoiceQuestionUI from './VoiceQuestionUI';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sword, 
  Shield, 
  Flame, 
  Zap, 
  Target,
  Play,
  ChevronRight,
  ChevronLeft,
  Terminal,
  Mic,
  Clock,
  AlertCircle,
  CheckCircle2,
  Trophy,
  XCircle
} from 'lucide-react';
import MonacoEditor from '@/components/code/MonacoEditor';
import { TestCase } from '@/types/course';

// ============================================================================
// Battle Start Screen
// ============================================================================
function StartBattleScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="lg:col-span-2">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl bg-zinc-900/40 backdrop-blur-md border border-white/10 shadow-xl overflow-hidden"
      >
        <div className="p-10 flex flex-col items-center text-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600/30 to-purple-600/30 border border-indigo-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.2)]">
            <Sword className="w-10 h-10 text-indigo-400" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-white mb-2 font-mono">Ready for Combat?</h2>
            <p className="text-zinc-400 max-w-md text-sm leading-relaxed">
              You'll have <span className="text-indigo-400 font-bold font-mono">30 seconds</span> to prepare your strategy,
              then <span className="text-indigo-400 font-bold font-mono">2 minutes</span> to execute your voice assault.
              Coding challenges will deploy the combat terminal.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 w-full max-w-sm mt-2">
            {[
              { icon: Clock, label: 'Prep time', value: '30s', color: 'text-amber-400' },
              { icon: Mic, label: 'Assault time', value: '2 min', color: 'text-indigo-400' },
              { icon: Zap, label: 'AI analysis', value: 'Live', color: 'text-emerald-400' },
            ].map((item, i) => (
              <motion.div 
                key={item.label} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className="rounded-xl bg-zinc-900/50 border border-white/10 p-3 text-center hover:border-indigo-500/30 transition-colors"
              >
                <item.icon className={`w-5 h-5 mx-auto mb-1 ${item.color}`} />
                <div className="text-xs text-zinc-500 mb-0.5 font-mono">{item.label}</div>
                <div className="text-sm font-bold text-zinc-200 font-mono">{item.value}</div>
              </motion.div>
            ))}
          </div>

          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3 text-xs text-amber-300/80 flex items-start gap-2 max-w-sm w-full">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            Ensure your microphone is enabled in browser settings before entering combat.
          </div>

          <motion.button
            onClick={onStart}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mt-2 px-10 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold shadow-lg shadow-indigo-500/20 transition flex items-center gap-2 text-base font-mono border border-indigo-400/30"
          >
            <Play className="w-5 h-5 fill-current" />
            ENGAGE BATTLE
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

// ============================================================================
// Coding Combat Interface
// ============================================================================
const LANGUAGE_OPTIONS = [
  { id: 63, name: 'JavaScript (Node.js)', icon: '⚡' },
  { id: 71, name: 'Python 3', icon: '🐍' },
  { id: 54, name: 'C++ (GCC 9.2)', icon: '⚙️' },
  { id: 62, name: 'Java (OpenJDK 13)', icon: '☕' },
  { id: 60, name: 'Go', icon: '🚀' },
  { id: 73, name: 'Rust', icon: '🦀' },
];

// ============================================================================
// Enhanced CodingCombatUI Component
// ============================================================================

function CodingCombatUI({
  question,
  currentIndex,
  totalQuestions,
  onNext,
  onPrev,
}: {
  question: Question & { testCases?: TestCase[] };
  currentIndex: number;
  totalQuestions: number;
  onNext: () => void;
  onPrev: () => void;
}) {
  // Battle States
  const [sourceCode, setSourceCode] = useState(question.userAnswer || '// Deploy your tactical solution here\nfunction maxSubArray(nums) {\n  // Your algorithm here\n}');
  const [languageId, setLanguageId] = useState(63); // Default JS
  const [stdin, setStdin] = useState('');
  const [consoleOutput, setConsoleOutput] = useState('');
  const [testResults, setTestResults] = useState<Array<{
    id: string;
    status: 'passed' | 'failed' | 'pending' | 'error';
    output?: string;
    expected?: string;
    executionTime?: number;
  }>>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'console' | 'testcases'>('console');
  const [isEditorFocused, setIsEditorFocused] = useState(false);

  // Reset when question changes
  useEffect(() => {
    setSourceCode(question.userAnswer || '// Deploy your tactical solution here\nfunction maxSubArray(nums) {\n  // Your algorithm here\n}');
    setConsoleOutput('');
    setTestResults([]);
    setActiveTab('console');
    setStdin('');
  }, [currentIndex, question]);

  // Calculate conquest progress
  const conqueredCount = testResults.filter(r => r.status === 'passed').length;
  const totalTestCases = question.testCases?.length || 0;
  const conquestProgress = totalTestCases > 0 ? (conqueredCount / totalTestCases) * 100 : 0;
  const allConquered = conqueredCount === totalTestCases && totalTestCases > 0;

  const runCode = async () => {
    setLoading(true);
    setConsoleOutput('⚔️  Initializing combat sequence...\n🎯  Targeting execution environment...\n');
    setActiveTab('console');
    
    try {
      const res = await fetch('http://localhost:8080/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          source_code: sourceCode, 
          language_id: languageId, 
          stdin: stdin 
        }),
      });
      const data = await res.json();
      
      if (data.success) {
        const output = data.data.stdout || data.data.stderr || data.data.compile_output || 'Mission completed. No output detected.';
        setConsoleOutput(
          `✅ EXECUTION SUCCESSFUL\n` +
          `⏱️  Time: ${data.data.time || 'N/A'}s | Memory: ${data.data.memory || 'N/A'}KB\n` +
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n${output}`
        );
      } else {
        setConsoleOutput(
          `❌ EXECUTION FAILED\n` +
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `Error Code: ${data.data?.status_id || 'Unknown'}\n` +
          `${data.message || 'Unknown tactical error'}`
        );
      }
    } catch (err) {
      setConsoleOutput(
        `💀 BATTLE SERVER UNREACHABLE\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `Connection to combat server failed. Check your network defenses.\n` +
        `Error: ${err instanceof Error ? err.message : 'Unknown error'}`
      );
    } finally {
      setLoading(false);
    }
  };

  const submitSolution = async () => {
    if (!question.testCases || question.testCases.length === 0) {
      setConsoleOutput('⚠️  No test cases defined for this objective.');
      setActiveTab('console');
      return;
    }

    setLoading(true);
    setActiveTab('testcases');
    setTestResults(question.testCases.map(tc => ({ id: tc.id, status: 'pending' })));
    
    try {
      const res = await fetch('http://localhost:8080/api/execute/testcases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_code: sourceCode,
          language_id: languageId,
          testcases: question.testCases.map((tc) => ({
            id: tc.id,
            input: tc.input,
            expected_output: tc.expectedOutput,
          })),
        }),
      });
      
      const data = await res.json();
      
      if (data.success && data.data?.results) {
        const results = data.data.results.map((r: any) => ({
          id: r.id,
          status: r.passed ? 'passed' : 'failed',
          output: r.actualOutput,
          expected: r.expectedOutput,
          executionTime: r.time
        }));
        setTestResults(results);
      } else {
        setConsoleOutput(`💀 SUBMISSION FAILED: ${data.message || 'Unknown error'}`);
        setActiveTab('console');
      }
    } catch (err) {
      setConsoleOutput(
        `💀 BATTLE SERVER UNREACHABLE\n` +
        `Failed to submit to arena. ${err instanceof Error ? err.message : ''}`
      );
      setActiveTab('console');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed': return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
      case 'failed': return <XCircle className="w-5 h-5 text-rose-400" />;
      case 'error': return <AlertCircle className="w-5 h-5 text-amber-400" />;
      case 'pending': return <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full" />;
      default: return null;
    }
  };

  const difficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'easy': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    case 'medium': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    case 'hard': return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
    default: return 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30';
  }
};

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed': return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400';
      case 'failed': return 'border-rose-500/30 bg-rose-500/10 text-rose-400';
      case 'error': return 'border-amber-500/30 bg-amber-500/10 text-amber-400';
      case 'pending': return 'border-indigo-500/30 bg-indigo-500/10 text-indigo-400';
      default: return 'border-zinc-700 bg-zinc-900/50 text-zinc-400';
    }
  };

  return (
    <div className="lg:col-span-2 space-y-4 h-full flex flex-col">
      {/* Combat Header - Objective Card */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-zinc-900/60 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden relative"
      >
        {/* Glow effect */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-500 opacity-50" />
        
        <div className="px-6 py-4 bg-black/40 border-b border-white/5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
              <Terminal className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-mono text-indigo-300 uppercase tracking-wider">Combat Terminal</span>
            </div>
            <div className="h-4 w-px bg-zinc-700" />
            <span className="text-sm font-mono text-zinc-400">
              OBJECTIVE <span className="text-white font-bold">{currentIndex + 1}</span>/{totalQuestions}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${difficultyColor(question.difficulty)} font-mono uppercase tracking-wider`}>
              {question.difficulty}
            </span>
            {allConquered && (
              <motion.div 
                initial={{ scale: 0 }} 
                animate={{ scale: 1 }} 
                className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-mono"
              >
                <Trophy className="w-3 h-3" />
                CONQUERED
              </motion.div>
            )}
          </div>
        </div>

        <div className="p-6 space-y-4">
          <h2 className="text-xl md:text-2xl font-bold text-white font-mono leading-relaxed">
            {question.questionText.split('\n')[0]}
          </h2>
          
          {question.questionText.includes('\n') && (
            <div className="text-zinc-300 text-sm font-mono leading-relaxed whitespace-pre-wrap">
              {question.questionText.split('\n').slice(1).join('\n')}
            </div>
          )}

          {/* Examples Section */}
          {question.examples && question.examples.length > 0 && (
            <div className="mt-4 space-y-3">
              <h3 className="text-xs font-mono text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                <Target className="w-3 h-3" />
                Tactical Examples
              </h3>
              <div className="grid gap-3">
                {question.examples.map((ex, idx) => (
                  <div key={idx} className="rounded-lg bg-black/30 border border-white/5 p-3 font-mono text-xs">
                    <div className="flex gap-2 mb-1">
                      <span className="text-zinc-500">Input:</span>
                      <span className="text-indigo-300">{ex.input}</span>
                    </div>
                    <div className="flex gap-2 mb-1">
                      <span className="text-zinc-500">Output:</span>
                      <span className="text-emerald-300">{ex.output}</span>
                    </div>
                    {ex.explanation && (
                      <div className="flex gap-2 text-zinc-400 mt-2 pt-2 border-t border-white/5">
                        <span className="text-zinc-500">Intel:</span>
                        <span>{ex.explanation}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Constraints */}
          {question.constraints && (
            <div className="flex flex-wrap gap-2 mt-4">
              {question.constraints.map((c, i) => (
                <span key={i} className="px-2 py-1 rounded bg-zinc-800/50 border border-zinc-700 text-xs text-zinc-400 font-mono">
                  {c}
                </span>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Main Combat Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-[600px]">
        {/* Code Editor Section */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className={`rounded-2xl bg-zinc-900/60 backdrop-blur-xl border ${isEditorFocused ? 'border-indigo-500/50 shadow-[0_0_30px_rgba(99,102,241,0.2)]' : 'border-white/10'} overflow-hidden flex flex-col transition-all duration-300`}
        >
          {/* Editor Toolbar */}
          <div className="px-4 py-3 bg-black/40 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-400" />
              <span className="text-xs font-mono text-zinc-400 uppercase">War Room Editor</span>
            </div>
            
            <select 
              value={languageId}
              onChange={(e) => setLanguageId(Number(e.target.value))}
              className="bg-zinc-800/80 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-zinc-300 font-mono focus:outline-none focus:border-indigo-500/50"
            >
              {LANGUAGE_OPTIONS.map(lang => (
                <option key={lang.id} value={lang.id}>
                  {lang.icon} {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* Monaco Editor */}
          <div className="flex-1 min-h-[300px] bg-[#0d0d0d]" onFocus={() => setIsEditorFocused(true)} onBlur={() => setIsEditorFocused(false)}>
            <MonacoEditor
              value={sourceCode}
              onChange={setSourceCode}
              language={LANGUAGE_OPTIONS.find(l => l.id === languageId)?.name.toLowerCase().includes('javascript') ? 'javascript' : 
                       LANGUAGE_OPTIONS.find(l => l.id === languageId)?.name.toLowerCase().includes('python') ? 'python' :
                       LANGUAGE_OPTIONS.find(l => l.id === languageId)?.name.toLowerCase().includes('java') ? 'java' :
                       LANGUAGE_OPTIONS.find(l => l.id === languageId)?.name.toLowerCase().includes('cpp') ? 'cpp' : 'javascript'}
              height="100%"
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: 'JetBrains Mono, monospace',
                padding: { top: 16 },
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          </div>

          {/* Custom Input Section */}
          <div className="border-t border-white/5 bg-black/20 p-4">
            <div className="flex items-center gap-2 mb-2 text-xs font-mono text-zinc-500 uppercase tracking-wider">
              <Target className="w-3 h-3" />
              Tactical Input (Stdin)
            </div>
            <textarea
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              placeholder="Enter custom test input here..."
              className="w-full h-16 bg-zinc-900/50 border border-zinc-800 rounded-lg p-3 text-xs font-mono text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/30 resize-none"
            />
          </div>
        </motion.div>

        {/* Output & Test Cases Panel */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl bg-zinc-900/60 backdrop-blur-xl border border-white/10 overflow-hidden flex flex-col"
        >
          {/* Tab Navigation */}
          <div className="flex border-b border-white/5 bg-black/40">
            <button
              onClick={() => setActiveTab('console')}
              className={`flex-1 px-4 py-3 text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                activeTab === 'console' 
                  ? 'bg-indigo-500/10 text-indigo-400 border-b-2 border-indigo-500' 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
              }`}
            >
              <Terminal className="w-4 h-4" />
              Battle Log {consoleOutput && '•'}
            </button>
            <button
              onClick={() => setActiveTab('testcases')}
              className={`flex-1 px-4 py-3 text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition-all relative ${
                activeTab === 'testcases' 
                  ? 'bg-emerald-500/10 text-emerald-400 border-b-2 border-emerald-500' 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
              }`}
            >
              <Shield className="w-4 h-4" />
              Test Conquest
              {totalTestCases > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 text-[10px]">
                  {conqueredCount}/{totalTestCases}
                </span>
              )}
            </button>
          </div>

          {/* Console Output */}
          {activeTab === 'console' && (
            <div className="flex-1 p-4 bg-black/60 font-mono text-xs overflow-auto">
              {consoleOutput ? (
                <pre className={`whitespace-pre-wrap ${consoleOutput.includes('❌') || consoleOutput.includes('💀') ? 'text-rose-300' : 'text-emerald-300'}`}>
                  {consoleOutput}
                </pre>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-zinc-600 gap-3">
                  <Terminal className="w-8 h-8 opacity-20" />
                  <span className="text-xs uppercase tracking-widest">Awaiting deployment...</span>
                </div>
              )}
            </div>
          )}

          {/* Test Cases Grid */}
          {activeTab === 'testcases' && (
            <div className="flex-1 overflow-auto p-4 space-y-3">
              {question.testCases ? (
                <>
                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-zinc-400 mb-2 font-mono">
                      <span>Conquest Progress</span>
                      <span className={allConquered ? 'text-emerald-400' : 'text-indigo-400'}>
                        {Math.round(conquestProgress)}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden border border-zinc-700">
                      <motion.div 
                        className={`h-full rounded-full ${allConquered ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${conquestProgress}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </div>

                  {/* Test Case Cards */}
                  <div className="grid gap-3">
                    {testResults.length > 0 ? (
                      testResults.map((result, idx) => (
                        <motion.div 
                          key={result.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className={`rounded-xl border p-4 ${getStatusColor(result.status)} backdrop-blur-sm`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {getStatusIcon(result.status)}
                              <span className="font-bold text-sm">Test Case {result.id}</span>
                            </div>
                            {result.executionTime && (
                              <span className="text-xs opacity-70">{result.executionTime}s</span>
                            )}
                          </div>
                          
                          {result.status === 'failed' && (
                            <div className="mt-2 space-y-1 text-xs font-mono">
                              <div className="flex gap-2">
                                <span className="opacity-50">Expected:</span>
                                <span className="text-emerald-400">{result.expected}</span>
                              </div>
                              <div className="flex gap-2">
                                <span className="opacity-50">Received:</span>
                                <span className="text-rose-400">{result.output || 'No output'}</span>
                              </div>
                            </div>
                          )}
                          
                          {result.status === 'passed' && (
                            <div className="mt-1 text-xs font-mono opacity-70">
                              Output matches expected result perfectly
                            </div>
                          )}
                        </motion.div>
                      ))
                    ) : (
                      <div className="h-48 flex flex-col items-center justify-center text-zinc-600 gap-3 border-2 border-dashed border-zinc-800 rounded-xl">
                        <Shield className="w-8 h-8 opacity-20" />
                        <span className="text-xs uppercase tracking-widest">No battles fought yet</span>
                        <span className="text-[10px] text-zinc-700">Deploy code to begin conquest</span>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="h-full flex items-center justify-center text-zinc-500 text-sm font-mono">
                  No test scenarios configured for this objective
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Action Bar */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex flex-wrap items-center justify-between gap-4 pt-2"
      >
        {/* Navigation */}
        <div className="flex items-center gap-2">
          <motion.button
            onClick={onPrev}
            disabled={currentIndex === 0}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-4 py-2.5 rounded-xl bg-zinc-800/50 border border-white/10 text-zinc-300 hover:bg-zinc-800 hover:border-indigo-500/30 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 font-mono text-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            RETREAT
          </motion.button>
          
          <motion.button
            onClick={onNext}
            disabled={currentIndex === totalQuestions - 1}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-4 py-2.5 rounded-xl bg-zinc-800/50 border border-white/10 text-zinc-300 hover:bg-zinc-800 hover:border-indigo-500/30 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 font-mono text-sm"
          >
            ADVANCE
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Execution Controls */}
        <div className="flex items-center gap-3">
          <motion.button
            onClick={runCode}
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-2.5 rounded-xl bg-zinc-800 border border-zinc-700 hover:border-amber-500/50 hover:bg-amber-500/10 text-amber-400 font-bold shadow-lg transition disabled:opacity-60 flex items-center gap-2 font-mono text-sm"
          >
            {loading && activeTab === 'console' ? (
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full" />
            ) : (
              <Zap className="w-4 h-4" />
            )}
            DEPLOY CODE
          </motion.button>

          <motion.button
            onClick={submitSolution}
            disabled={loading || !question.testCases}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold shadow-lg shadow-indigo-500/20 transition disabled:opacity-60 flex items-center gap-2 font-mono text-sm border border-indigo-400/30 ${allConquered ? 'from-emerald-600 to-teal-600 shadow-emerald-500/20 border-emerald-400/30' : ''}`}
          >
            {loading && activeTab === 'testcases' ? (
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <Sword className="w-4 h-4" />
            )}
            {allConquered ? 'MISSION ACCOMPLISHED' : 'SUBMIT TO ARENA'}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
// ============================================================================
// Main QuestionCard Component
// ============================================================================



function QuestionCard(

  {
    currentQuesiton,
    questionType,
    interviewPhase,
    questionNo,
    isRecording,
    isSpeaking,
    isListening,
    prepTime
  }:{
    currentQuesiton: Question,
  questionType: string,
  interviewPhase: string,
  questionNo: number,
  isRecording: boolean,
  isSpeaking: boolean,
  isListening: boolean,
  prepTime: number
  }

  

  


) {
  const [started, setStarted] = useState(false);
  const [questions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(1);

  if (interviewPhase=='intro') {
    return <StartBattleScreen onStart={() => setStarted(true)} />;
  }


  const goToNext = () => {
    if (currentIndex < questions.length - 1) setCurrentIndex(i => i + 1);
  };
  const goToPrev = () => {
    if (currentIndex > 0) setCurrentIndex(i => i - 1);
  };

  if (questionType=='coding') {
    return (
      <CodingCombatUI
        question={currentQuesiton}
        currentIndex={questionNo}
        totalQuestions={questions.length}
        onNext={goToNext}
        onPrev={goToPrev}
      />
    );
  }

  return (
    <>
    </>
  );
}

export default QuestionCard;