'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MonacoEditor from './MonacoEditor';
import {
  Play,
  RotateCcw,
  Zap,
  CheckCircle2,
  XCircle,
  Terminal,
  Eye,
  EyeOff,
  Clock,
} from 'lucide-react';

interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  description?: string;
}

interface CodeExecutorProps {
  starterCode: string;
  language: string;
  languageId: number;
  testCases: TestCase[];
  problemTitle: string;
}

interface TestResult {
  id: string;
  status: 'Accepted' | 'Wrong Answer' | 'Runtime Error' | 'Compilation Error' | 'Time Limit Exceeded';
  input: string;
  expected: string;
  actual: string;
  executionTime?: string;
}

type RightTab = 'testcases' | 'console';

export default function CodeExecutor({
  starterCode,
  language,
  languageId,
  testCases,
  problemTitle,
}: CodeExecutorProps) {
  const [sourceCode, setSourceCode] = useState(starterCode);
  const [stdin, setStdin] = useState(testCases[0]?.input ?? '');
  const [consoleOutput, setConsoleOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [rightTab, setRightTab] = useState<RightTab>('testcases');
  const [selectedTcId, setSelectedTcId] = useState(testCases[0]?.id ?? '');

  const selectedResult = testResults.find((r) => r.id === selectedTcId);
  const passCount = testResults.filter((r) => r.status === 'Accepted').length;
  const allPassed = testResults.length > 0 && passCount === testResults.length;
  const someFailed = testResults.length > 0 && passCount < testResults.length;

  /* ── Run single ── */
  const runCode = async () => {
    setLoading(true);
    setConsoleOutput('');
    try {
      const res = await fetch('http://localhost:8080/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source_code: sourceCode, language_id: languageId, stdin }),
      });
      const data = await res.json();
      if (data.success) {
        setConsoleOutput(data.data.stdout || data.data.stderr || data.data.compile_output || 'No output');
      } else {
        setConsoleOutput(`Error: ${data.message}`);
      }
    } catch {
      setConsoleOutput('Execution failed. Check connection to battle server.');
    } finally {
      setLoading(false);
      setRightTab('console');
    }
  };

  /* ── Submit all ── */
  const submitSolution = async () => {
    setLoading(true);
    setTestResults([]);
    try {
      const res = await fetch('http://localhost:8080/api/execute/testcases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_code: sourceCode,
          language_id: languageId,
          testcases: testCases.map((tc) => ({
            id: tc.id,
            input: tc.input,
            expected_output: tc.expectedOutput,
          })),
        }),
      });
      const data = await res.json();
      console.log(data);
      if (data.success) {
        setTestResults(data.data.results);
        setRightTab('testcases');
      } else {
        setConsoleOutput(`Submission failed: ${data.message}`);
        setRightTab('console');
      }
    } catch {
      setConsoleOutput('Battle server unreachable. Retry attack.');
      setRightTab('console');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden">

      {/* ─── CENTER: Editor ─── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Editor toolbar */}
        <div className="h-10 flex-shrink-0 flex items-center px-3 gap-2 bg-[#111113] border-b border-zinc-800">
          <span className="font-mono text-[11px] text-zinc-400 uppercase tracking-wider">
            solution.{language === 'python' ? 'py' : language === 'cpp' ? 'cpp' : language === 'javascript' ? 'js' : language}
          </span>
          <div className="flex-1" />
          <button
            onClick={() => setSourceCode(starterCode)}
            className="flex items-center gap-1.5 px-3 py-1 rounded border border-zinc-700 text-zinc-500 hover:text-zinc-300 hover:border-zinc-600 font-mono text-[10px] uppercase tracking-wider transition-all"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        {/* Monaco */}
        <div className="flex-1 overflow-hidden">
          <MonacoEditor
            value={sourceCode}
            onChange={setSourceCode}
            language={language === 'cpp' ? 'cpp' : language}
            height="100%"
          />
        </div>

        {/* Action bar */}
        <div className="h-14 flex-shrink-0 flex items-center px-4 gap-3 bg-[#111113] border-t border-zinc-800">
          {/* Status pill */}
          <AnimatePresence mode="wait">
            {allPassed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] uppercase tracking-wider"
              >
                <CheckCircle2 className="w-3 h-3" />
                All Tests Passed
              </motion.div>
            )}
            {someFailed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 font-mono text-[10px] uppercase tracking-wider"
              >
                <XCircle className="w-3 h-3" />
                {passCount}/{testResults.length} Passed
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex-1" />

          <button
            onClick={runCode}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2 rounded-lg border border-zinc-700 text-zinc-300 hover:border-indigo-500/50 hover:text-indigo-400 hover:bg-indigo-500/5 transition-all font-mono text-xs uppercase tracking-wider disabled:opacity-40"
          >
            {loading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                className="w-3.5 h-3.5 border-2 border-zinc-600 border-t-indigo-400 rounded-full"
              />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            Run
          </button>

          <button
            onClick={submitSolution}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white transition-all font-mono text-xs uppercase tracking-wider font-semibold disabled:opacity-40 shadow-[0_0_16px_rgba(99,102,241,0.25)]"
          >
            <Zap className="w-3.5 h-3.5" />
            Submit
          </button>
        </div>
      </div>

      {/* ─── RIGHT PANEL: Test Results / Console ─── */}
      <div className="w-[340px] flex-shrink-0 flex flex-col border-l border-zinc-800 overflow-hidden">

        {/* Right tabs */}
        <div className="flex bg-[#111113] border-b border-zinc-800 flex-shrink-0">
          <button
            onClick={() => setRightTab('testcases')}
            className={`px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider border-b-2 transition-colors ${
              rightTab === 'testcases'
                ? testResults.length === 0
                  ? 'text-indigo-400 border-indigo-500'
                  : allPassed
                  ? 'text-emerald-400 border-emerald-500'
                  : 'text-rose-400 border-rose-500'
                : 'text-zinc-500 border-transparent hover:text-zinc-300'
            }`}
          >
            Test Cases ({testCases.filter((tc) => !tc.isHidden).length})
          </button>
          <button
            onClick={() => setRightTab('console')}
            className={`px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider border-b-2 transition-colors ${
              rightTab === 'console'
                ? 'text-indigo-400 border-indigo-500'
                : 'text-zinc-500 border-transparent hover:text-zinc-300'
            }`}
          >
            Console
          </button>
        </div>

        {/* Test case selector pills */}
        {rightTab === 'testcases' && (
          <div className="flex items-center gap-2` px-4 pt-3 pb-2 flex-wrap flex-shrink-0">
           {testCases.map((tc, index)=> {
              const result = testResults.find((r, i) => i === index);
              const isSelected = selectedTcId === tc.id;
              const isPassed = result?.status === 'Accepted';
              const isFailed = result && result.status !== 'Accepted';

              console.log(result);
              return (
                <button
                  key={tc.id}
                  onClick={() => {
                    setSelectedTcId(tc.id);
                    setStdin(tc.input);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded font-mono text-[10px] uppercase tracking-wider border transition-all ${
                    isSelected
                      ? isPassed
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : isFailed
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                        : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isPassed ? 'bg-emerald-400' : isFailed ? 'bg-rose-400' : 'bg-zinc-600'}`} />
                  Case {index + 1}
                </button>
                )
           })}

            {testCases.some((tc) => tc.isHidden) && (
              <span className="flex items-center gap-1 font-mono text-[10px] text-zinc-700 uppercase tracking-wider">
                <EyeOff className="w-3 h-3" />
                +{testCases.filter((tc) => tc.isHidden).length} hidden
              </span>
            )}
          </div>
        )}

        {/* Panel body */}
        <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-800">
          <AnimatePresence mode="wait">
            {rightTab === 'testcases' ? (
              <motion.div
                key="testcases"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <TestCaseDetail
                  testCase={testCases.find((tc) => tc.id === selectedTcId)}
                  result={selectedResult}
                  loading={loading}
                  stdin={stdin}
                  setStdin={setStdin}
                />
              </motion.div>
            ) : (
              <motion.div
                key="console"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <ConsoleOutput output={consoleOutput} loading={loading} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Summary footer */}
        {testResults.length > 0 && (
          <div className="flex-shrink-0 flex items-center gap-3 px-4 py-2.5 bg-[#111113] border-t border-zinc-800">
            <span className="font-mono text-xs text-emerald-400 font-semibold">
              {passCount}
            </span>
            <span className="font-mono text-xs text-zinc-600">/</span>
            <span className="font-mono text-xs text-zinc-400">
              {testResults.length}
            </span>

            <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${(passCount / testResults.length) * 100}%` }}
              />
            </div>

            <span className="font-mono text-[10px] text-zinc-600 uppercase tracking-wider">
              {allPassed ? 'All passed' : `${testResults.length - passCount} failed`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   Test Case Detail
───────────────────────────────────────── */
function TestCaseDetail({
  testCase,
  result,
  loading,
  stdin,
  setStdin,
}: {
  testCase?: TestCase;
  result?: TestResult;
  loading: boolean;
  stdin: string;
  setStdin: (v: string) => void;
}) {
  if (!testCase) return null;

  return (
    <div className="p-4 space-y-3">
      {/* Result status */}
      {loading ? (
        <div className="flex items-center gap-2 text-zinc-500 font-mono text-xs">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
            className="w-3.5 h-3.5 border-2 border-zinc-700 border-t-indigo-400 rounded-full"
          />
          Executing...
        </div>
      ) : result ? (
        <div
          className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border ${
            result.status === 'Accepted'
              ? 'bg-emerald-500/5 border-emerald-500/20'
              : 'bg-rose-500/5 border-rose-500/20'
          }`}
        >
          {result.status === 'Accepted' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          )}
          <span
            className={`font-mono text-xs font-semibold uppercase tracking-wider ${
              result.status === 'Accepted' ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {result.status}
          </span>
          {result.executionTime && (
            <span className="ml-auto flex items-center gap-1 font-mono text-[10px] text-zinc-600">
              <Clock className="w-3 h-3" />
              {result.executionTime}s
            </span>
          )}
        </div>
      ) : null}

      {/* Input */}
      <OutputBlock label="Input" value={testCase.input} color="blue" />

      {/* Expected */}
      <OutputBlock label="Expected Output" value={testCase.expectedOutput} color="green" />

      {/* Actual */}
      {result && (
        <OutputBlock
          label="Your Output"
          value={result.actual || '(empty)'}
          color={result.status === 'Accepted' ? 'green' : 'red'}
        />
      )}

      {/* Custom stdin */}
      <div>
        <div className="font-mono text-[10px] text-zinc-600 uppercase tracking-wider mb-1.5">
          Custom stdin
        </div>
        <textarea
          value={stdin}
          onChange={(e) => setStdin(e.target.value)}
          rows={3}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 font-mono text-xs text-zinc-300 focus:outline-none focus:border-indigo-500/40 resize-none placeholder-zinc-700 transition-colors"
          placeholder="Custom input..."
        />
      </div>
    </div>
  );
}

function OutputBlock({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: 'blue' | 'green' | 'red';
}) {
  const colorMap = {
    blue: 'text-sky-400',
    green: 'text-emerald-400',
    red: 'text-rose-400',
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3">
      <div className="font-mono text-[10px] text-zinc-600 uppercase tracking-wider mb-1.5">
        {label}
      </div>
      <pre className={`font-mono text-xs whitespace-pre-wrap break-words ${colorMap[color]}`}>
        {value}
      </pre>
    </div>
  );
}

/* ─────────────────────────────────────────
   Console Output
───────────────────────────────────────── */
function ConsoleOutput({ output, loading }: { output: string; loading: boolean }) {
  return (
    <div className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <Terminal className="w-3.5 h-3.5 text-zinc-600" />
        <span className="font-mono text-[10px] text-zinc-600 uppercase tracking-wider">stdout</span>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-zinc-500 font-mono text-xs">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
            className="w-3.5 h-3.5 border-2 border-zinc-700 border-t-indigo-400 rounded-full"
          />
          Running...
        </div>
      ) : output ? (
        <pre className="font-mono text-xs text-zinc-300 whitespace-pre-wrap break-words leading-relaxed">
          {output}
        </pre>
      ) : (
        <p className="font-mono text-xs text-zinc-700 uppercase tracking-wider">
          Run code to see output...
        </p>
      )}
    </div>
  );
}