
'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import MonacoEditor from './MonacoEditor';
import TestCasePanel from './TestCasePanel';
import OutputConsole from './OutputConsole';
import { Play, RotateCcw, Terminal, Zap, CheckCircle2, XCircle } from 'lucide-react';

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

export default function CodeExecutor({
  starterCode,
  language,
  languageId,
  testCases,
  problemTitle,
}: CodeExecutorProps) {
  const [sourceCode, setSourceCode] = useState(starterCode);
  const [stdin, setStdin] = useState(testCases[0]?.input || '');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [activeTab, setActiveTab] = useState<'editor' | 'testcases'>('editor');
  const [selectedTestCase, setSelectedTestCase] = useState(testCases[0]?.id || '');

  // Single code run
  const runCode = async () => {
    setLoading(true);
    setOutput('');
    
    try {
      const response = await fetch('http://localhost:8080/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_code: sourceCode,
          language_id: languageId,
          stdin,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        const outputText = result.data.stdout || result.data.stderr || result.data.compile_output || 'No output';
        setOutput(outputText);
      } else {
        setOutput(`Error: ${result.message}`);
      }
    } catch (error) {
      setOutput('Execution failed. Check connection to battle server.');
    } finally {
      setLoading(false);
    }
  };

  // Run all test cases
  const submitSolution = async () => {
    setLoading(true);
    setTestResults([]);
    
    try {
      const response = await fetch('http://localhost:8080/api/execute/testcases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_code: sourceCode,
          language_id: languageId,
          testcases: testCases.map(tc => ({
            id: tc.id,
            input: tc.input,
            expected_output: tc.expectedOutput,
          })),
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        setTestResults(result.data.results);
        setActiveTab('testcases');
      } else {
        setOutput(`Submission failed: ${result.message}`);
      }
    } catch (error) {
      setOutput('Battle server unreachable. Retry attack.');
    } finally {
      setLoading(false);
    }
  };

  const allPassed = testResults.length > 0 && testResults.every(r => r.status === 'Accepted');
  const someFailed = testResults.length > 0 && testResults.some(r => r.status !== 'Accepted');

  return (
    <div className="bg-zinc-900/50 rounded-2xl border border-white/10 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-zinc-900/80 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Terminal className="w-5 h-5 text-indigo-400" />
          <span className="font-mono text-sm text-zinc-300 uppercase tracking-wider">Combat Terminal</span>
          <span className="text-zinc-600">|</span>
          <span className="font-mono text-xs text-zinc-500">{language.toUpperCase()}</span>
        </div>
        
        <div className="flex items-center gap-2">
          {allPassed && (
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-mono"
            >
              <CheckCircle2 className="w-3 h-3" />
              ALL TESTS PASSED
            </motion.div>
          )}
          {someFailed && (
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-mono"
            >
              <XCircle className="w-3 h-3" />
              TESTS FAILED
            </motion.div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
        {/* Editor Section */}
        <div className="border-r border-white/10">
          <div className="flex items-center gap-4 px-4 py-2 bg-zinc-950/50 border-b border-white/5">
            <button
              onClick={() => setActiveTab('editor')}
              className={`text-xs font-mono uppercase tracking-wider transition-colors ${
                activeTab === 'editor' ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Editor
            </button>
            <button
              onClick={() => setActiveTab('testcases')}
              className={`text-xs font-mono uppercase tracking-wider transition-colors ${
                activeTab === 'testcases' ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Test Cases ({testCases.filter(tc => !tc.isHidden).length})
            </button>
          </div>

          <div className="h-[500px]">
            {activeTab === 'editor' ? (
              <MonacoEditor
                value={sourceCode}
                onChange={setSourceCode}
                language={language === 'cpp' ? 'cpp' : language}
                height="500px"
              />
            ) : (
              <TestCasePanel
                testCases={testCases}
                testResults={testResults}
                selectedId={selectedTestCase}
                onSelect={setSelectedTestCase}
                onStdinChange={setStdin}
              />
            )}
          </div>
        </div>

        {/* Output Section */}
        <div className="flex flex-col">
          <OutputConsole 
            output={output} 
            loading={loading}
            testResults={testResults}
            selectedTestCase={selectedTestCase}
          />
          
          {/* Custom Input */}
          <div className="px-4 py-3 bg-zinc-950/30 border-t border-white/5">
            <div className="text-xs text-zinc-500 font-mono mb-2 uppercase">Custom Input (stdin)</div>
            <textarea
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              className="w-full h-20 bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-xs font-mono text-zinc-300 focus:outline-none focus:border-indigo-500/50 resize-none"
              placeholder="Enter custom input here..."
            />
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="px-6 py-4 bg-zinc-900/80 border-t border-white/10 flex items-center justify-between">
        <motion.button
          onClick={() => setSourceCode(starterCode)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700 transition-all font-mono text-sm"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </motion.button>

        <div className="flex items-center gap-3">
          <motion.button
            onClick={runCode}
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-6 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 hover:border-indigo-500/50 hover:text-indigo-400 transition-all font-mono text-sm disabled:opacity-50"
          >
            {loading ? (
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-4 h-4 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full"
              />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
            Run Code
          </motion.button>

          <motion.button
            onClick={submitSolution}
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-6 py-2 rounded-lg bg-indigo-500 text-white hover:bg-indigo-400 transition-all font-mono text-sm font-bold shadow-[0_0_20px_rgba(99,102,241,0.3)] disabled:opacity-50"
          >
            <Zap className="w-4 h-4" />
            Submit Solution
          </motion.button>
        </div>
      </div>
    </div>
  );
}