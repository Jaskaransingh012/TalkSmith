'use client';
import Avatar from '@/components/Ai_Avatar';
import React, { useState } from 'react';
import QuestionList from './(components)/QuestionList';
import { Interview, Question } from '@/types/interview';

// ============================================================================
// TypeScript Interfaces
// ============================================================================


// ============================================================================
// Mock Interview Data (based on the provided structure)
// ============================================================================
const mockInterviewData: Interview = {
  _id: '69bad4e31381d0db1f890f97',
  user: '69b03e9cb90d33dbcbd8ebb3',
  title: 'Algorithms Mastery',
  difficulty: 'medium',
  status: 'scheduled',
  questions: [
    {
      questionId: null,
      questionText: "Given an array of integers, find the maximum sum of a contiguous subarray using Kadane's Algorithm.",
      type: 'coding',
      difficulty: 'medium',
      userAnswer: 'fdsaf',
      feedback: '',
      score: null,
      answeredAt: null,
      _id: '69bad4e31381d0db1f890f98'
    },
    {
      questionId: null,
      questionText: 'Explain the difference between a graph and a tree. Can a tree be considered a graph?',
      type: 'conceptual',
      difficulty: 'easy',
      userAnswer: '',
      feedback: '',
      score: null,
      answeredAt: null,
      _id: '69bad4e31381d0db1f890f99'
    },
    {
      questionId: null,
      questionText: 'How would you detect a cycle in a directed graph? Describe the algorithm you would use.',
      type: 'conceptual',
      difficulty: 'hard',
      userAnswer: '',
      feedback: '',
      score: null,
      answeredAt: null,
      _id: '69bad4e31381d0db1f890f9a'
    },
    {
      questionId: null,
      questionText: 'Given a list of edges of a graph, implement a function to determine if the graph is bipartite.',
      type: 'coding',
      difficulty: 'medium',
      userAnswer: '',
      feedback: '',
      score: null,
      answeredAt: null,
      _id: '69bad4e31381d0db1f890f9b'
    },
    {
      questionId: null,
      questionText: 'Write a function that takes in a 2D array and returns the maximum product of any two numbers in the array.',
      type: 'coding',
      difficulty: 'medium',
      userAnswer: '',
      feedback: '',
      score: null,
      answeredAt: null,
      _id: '69bad4e31381d0db1f890f9c'
    },
    {
      questionId: null,
      questionText: 'What is the time complexity of searching for an element in an unsorted array? Explain your reasoning.',
      type: 'conceptual',
      difficulty: 'easy',
      userAnswer: '',
      feedback: '',
      score: null,
      answeredAt: null,
      _id: '69bad4e31381d0db1f890f9d'
    },
    {
      questionId: null,
      questionText: 'Given an undirected graph represented by an adjacency matrix, write a function to perform a breadth-first search (BFS) starting from a given node.',
      type: 'coding',
      difficulty: 'medium',
      userAnswer: '',
      feedback: '',
      score: null,
      answeredAt: null,
      _id: '69bad4e31381d0db1f890f9e'
    },
    {
      questionId: null,
      questionText: 'Describe a scenario where using a graph data structure would be more beneficial than using an array.',
      type: 'behavioral',
      difficulty: 'medium',
      userAnswer: '',
      feedback: '',
      score: null,
      answeredAt: null,
      _id: '69bad4e31381d0db1f890f9f'
    }
  ],
  currentQuestionIndex: 1,
  overallFeedback: '',
  overallScore: null,
  createdAt: '2026-03-18T16:37:55.648Z',
  __v: 0
};

// Helper: difficulty badge color mapping
const difficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'easy': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    case 'medium': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    case 'hard': return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
    default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  }
};

// Helper: type badge styling
const typeBadgeStyle = (type: string) => {
  switch (type) {
    case 'coding': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    case 'conceptual': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
    case 'behavioral': return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
    default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  }
};

// ============================================================================
// Code Editor Component (Simple but elegant with line numbers)
// ============================================================================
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

// ============================================================================
// Main Interview Page Component
// ============================================================================
export default function InterviewPage() {
  // State for managing interview answers and current question index
  const [questions, setQuestions] = useState<Question[]>(() => 
    mockInterviewData.questions.map(q => ({ ...q, userAnswer: '' }))
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [codeLanguage, setCodeLanguage] = useState<string>('javascript');
  const [showMockFeedback, setShowMockFeedback] = useState<boolean>(false);
  const [aiThinking, setAiThinking] = useState<boolean>(false);

  const currentQuestion = questions[currentIndex];
  const isCoding = currentQuestion.type === 'coding';
  const totalQuestions = questions.length;
  const answeredCount = questions.filter(q => q.userAnswer.trim().length > 0).length;

  // Update answer for current question
  const updateAnswer = (newAnswer: string) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentIndex].userAnswer = newAnswer;
    setQuestions(updatedQuestions);
  };

  // Navigate to next/previous question
  const goToNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowMockFeedback(false);
    }
  };

  const goToPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowMockFeedback(false);
    }
  };


  // Simulate AI feedback (frontend mock)
  const handleSubmitAnswer = () => {
    setAiThinking(true);
    setTimeout(() => {
      setAiThinking(false);
      setShowMockFeedback(true);
    }, 1500);
  };

  // Progress percentage
  const progressPercentage = (answeredCount / totalQuestions) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-slate-900 text-gray-100">
      {/* Subtle Grid Background */}

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6 md:py-8 lg:py-10">
        {/* Header with Interview Info */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                {mockInterviewData.title}
              </h1>
              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${difficultyColor(mockInterviewData.difficulty)}`}>
                {mockInterviewData.difficulty.toUpperCase()}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                {mockInterviewData.status}
              </span>
            </div>
            <p className="text-gray-400 mt-2 text-sm">
              {totalQuestions} questions • {answeredCount} answered • {totalQuestions - answeredCount} remaining
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-gray-800/50 rounded-full px-4 py-2 backdrop-blur-sm border border-gray-700/50">
              <span className="text-sm text-gray-300">Overall Score: </span>
              <span className="font-semibold text-amber-400">
                {mockInterviewData.overallScore !== null ? mockInterviewData.overallScore : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Interview Progress</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Two Column Layout: Left (AI & Video & Questions) | Right (Question & Answer) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-1 space-y-6">
            {/* AI Agent Avatar Card */}
            <div className="relative overflow-hidden rounded-2xl bg-gray-800/40 backdrop-blur-md border border-gray-700/50 shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 pointer-events-none"></div>
              <div className="p-5">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                      <span className="text-3xl">🤖</span>
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-gray-800 animate-pulse"></div>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                      Nexus AI
                      <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full">Interviewer</span>
                    </h3>
                    <p className="text-gray-400 text-sm">Active • Listening</p>
                    {aiThinking && (
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-xs text-blue-400">Analyzing answer</span>
                        <span className="loading-dots">...</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-700/50">
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Response time</span>
                    <span>&lt; 2s avg</span>
                  </div>
                </div>
              </div>
            </div>

            {/* My Video Placeholder */}
            <div className="rounded-2xl bg-gray-800/40 backdrop-blur-md border border-gray-700/50 overflow-hidden shadow-xl">
              <div className="bg-gray-900/60 px-4 py-2 border-b border-gray-700/50 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                <span className="text-sm font-medium text-gray-300">Your Video Feed</span>
              </div>
              <div className="relative aspect-video bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto rounded-full bg-gray-700/70 flex items-center justify-center mb-3">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <p className="text-gray-400 text-sm">Camera preview</p>
                  <p className="text-xs text-gray-500 mt-1">You're on camera</p>
                </div>
              </div>
            </div>

            {/* Questions List */}
            <QuestionList interview={mockInterviewData}  />
          </div>

          {/* RIGHT COLUMN - Current Question & Answer */}
          <div className="lg:col-span-2 space-y-6">
            {/* Question Card */}
            <div className="rounded-2xl bg-gray-800/40 backdrop-blur-md border border-gray-700/50 shadow-xl overflow-hidden">
              <div className="px-5 py-4 bg-gray-900/40 border-b border-gray-700/50 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono text-gray-400">Question {currentIndex + 1}/{totalQuestions}</span>
                  <div className="h-4 w-px bg-gray-700"></div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${typeBadgeStyle(currentQuestion.type)}`}>
                    {currentQuestion.type}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${difficultyColor(currentQuestion.difficulty)}`}>
                    {currentQuestion.difficulty}
                  </span>
                </div>
                {currentQuestion.userAnswer && (
                  <span className="text-xs text-emerald-400 flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Answered
                  </span>
                )}
              </div>
              <div className="p-6">
                <p className="text-xl md:text-2xl font-medium leading-relaxed text-gray-100">
                  {currentQuestion.questionText}
                </p>
                {currentQuestion.type === 'coding' && (
                  <div className="mt-3 text-xs text-blue-300/70 flex items-center gap-2">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                    Provide your solution in the editor below
                  </div>
                )}
              </div>
            </div>

            {/* Answer Area - Dynamic: Editor for coding, Textarea for conceptual/behavioral */}
            <div className="rounded-2xl bg-gray-800/40 backdrop-blur-md border border-gray-700/50 shadow-xl overflow-hidden">
              <div className="px-5 py-3 bg-gray-900/40 border-b border-gray-700/50">
                <h3 className="font-medium text-gray-200 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Your Answer
                </h3>
              </div>
              <div className="p-5">
                {isCoding ? (
                  <CodeEditor
                    value={currentQuestion.userAnswer}
                    onChange={updateAnswer}
                    language={codeLanguage}
                    onLanguageChange={setCodeLanguage}
                  />
                ) : (
                  <textarea
                    value={currentQuestion.userAnswer}
                    onChange={(e) => updateAnswer(e.target.value)}
                    rows={8}
                    className="w-full bg-gray-900/60 rounded-xl border border-gray-700/60 p-4 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition resize-y font-mono text-sm"
                    placeholder="Type your answer here... Be detailed and structured."
                  />
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-3 mt-6">
                  <div className="flex gap-3">
                    <button
                      onClick={goToPrev}
                      disabled={currentIndex === 0}
                      className="px-5 py-2 rounded-xl bg-gray-700/50 text-gray-300 hover:bg-gray-700 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Previous
                    </button>
                    <button
                      onClick={goToNext}
                      disabled={currentIndex === totalQuestions - 1}
                      className="px-5 py-2 rounded-xl bg-gray-700/50 text-gray-300 hover:bg-gray-700 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      Next
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                  <button
                    onClick={handleSubmitAnswer}
                    className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium shadow-lg shadow-blue-500/20 transition flex items-center gap-2"
                  >
                    {aiThinking ? (
                      <>
                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Evaluating...
                      </>
                    ) : (
                      <>Submit Answer</>
                    )}
                  </button>
                </div>

                {/* Mock AI Feedback Section */}
                {showMockFeedback && (
                  <div className="mt-6 p-4 rounded-xl bg-gray-900/60 border border-gray-700/50 animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm">🤖</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-purple-300">AI Feedback</p>
                        <p className="text-sm text-gray-300 mt-1">
                          {currentQuestion.type === 'coding' 
                            ? "Great start! Your solution handles the core logic. Consider edge cases like empty arrays. I'll review complexity in the final evaluation."
                            : "Good conceptual understanding. You've covered key points. For a stronger answer, add real-world examples."}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}