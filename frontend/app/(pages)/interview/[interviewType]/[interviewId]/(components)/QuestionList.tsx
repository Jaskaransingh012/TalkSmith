'use client';
import { Interview, Question } from '@/types/interview';
import React from 'react';

interface QuestionListProps {
  interview: Interview;
//   onSelectQuestion?: (questionIndex: number) => void;
}

const QuestionList: React.FC<QuestionListProps> = ({ interview }) => {
  const { questions, currentQuestionIndex } = interview;

  const handleQuestionClick = (index: number) => {
    // Only allow if not locked (index <= currentQuestionIndex)
    // if (index <= currentQuestionIndex && onSelectQuestion) {
    //   onSelectQuestion(index);
    // }
  };

  const isSolved = (question: Question) => {
    return question.userAnswer && question.userAnswer.trim().length > 0;
  };

  const isCurrent = (index: number) => {
    return index === currentQuestionIndex;
  };

  const isLocked = (index: number) => {
    return index > currentQuestionIndex;
  };

  return (
    <div className="rounded-2xl bg-gray-800/40 backdrop-blur-md border border-gray-700/50 shadow-xl overflow-hidden">
      {/* Header with progress */}
      <div className="px-4 py-3 bg-gray-900/50 border-b border-gray-700/50 flex justify-between items-center">
        <h3 className="font-semibold text-gray-200 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          Question Bank
        </h3>
        <div className="text-xs text-gray-400">
          {questions.filter(isSolved).length} / {questions.length} solved
        </div>
      </div>

      {/* Question List */}
      <div className="max-h-[320px] overflow-y-auto custom-scroll">
        {questions.map((q, idx) => {
          const solved = isSolved(q);
          const current = isCurrent(idx);
          const locked = isLocked(idx);

          // Determine styling based on state
          let buttonClasses = `
            w-full text-left px-4 py-3 border-b border-gray-700/30 
            transition-all duration-200 
            ${locked ? 'cursor-not-allowed opacity-60' : 'hover:bg-gray-700/30 cursor-pointer'}
          `;

          if (current) {
            buttonClasses += ' bg-gradient-to-r from-blue-500/20 to-blue-600/10 border-l-4 border-l-blue-500';
          } else if (solved) {
            buttonClasses += ' border-l-4 border-l-emerald-500/50';
          } else {
            buttonClasses += ' border-l-4 border-l-transparent';
          }

          return (
            <button
              key={q._id}
              className={buttonClasses}
              onClick={() => handleQuestionClick(idx)}
              disabled={locked}
            >
              <div className="flex justify-between items-center gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {/* Question number */}
                    <span className={`text-xs font-mono ${current ? 'text-blue-400' : 'text-gray-400'}`}>
                      Q{idx + 1}
                    </span>

                    {/* Type badge */}
                    <span className={`text-xs px-1.5 py-0.5 rounded border border-gray-600 text-gray-300`}>
                      {q.type}
                    </span>

                    {/* Difficulty badge */}
                    <span className={`text-xs px-1.5 py-0.5 rounded border border-gray-600 text-gray-300`}>
                      {q.difficulty}
                    </span>

                    {/* Status badges */}
                    {solved && (
                      <span className="text-xs px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Solved
                      </span>
                    )}

                    {current && !solved && (
                      <span className="text-xs px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
                          <polygon points="10,8 16,12 10,16 10,8" fill="currentColor" />
                        </svg>
                        Current
                      </span>
                    )}

                    {locked && (
                      <span className="text-xs px-1.5 py-0.5 rounded bg-gray-700/50 text-gray-400 border border-gray-600 flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6-4h12a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2v-6a2 2 0 012-2zm10-4V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        Locked
                      </span>
                    )}
                  </div>

                  <p className={`text-sm ${current ? 'text-blue-200' : 'text-gray-300'} line-clamp-1`}>
                    {q.questionText.length > 60 ? q.questionText.substring(0, 60) + '...' : q.questionText}
                  </p>
                </div>

                {/* Additional icons */}
                {solved && !current && (
                  <svg className="w-4 h-4 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}

                {current && (
                  <svg className="w-4 h-4 text-blue-400 flex-shrink-0 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                )}

                {locked && (
                  <svg className="w-4 h-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6-4h12a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2v-6a2 2 0 012-2zm10-4V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuestionList;