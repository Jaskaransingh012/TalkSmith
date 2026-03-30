'use client';
import { Interview } from '@/types/interview';
import React from 'react'

function QuestionCard({interview}: {interview: Interview}) {
  return (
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
  )
}

export default QuestionCard