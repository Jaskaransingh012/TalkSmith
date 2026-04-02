'use client';

import { Interview, Question } from '@/types/interview';
import React from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  Lock, 
  Play, 
  Target,
  Shield,
  Sword
} from 'lucide-react';

interface QuestionListProps {
  interview: Interview;
}

const QuestionList: React.FC<QuestionListProps> = ({ interview }) => {
  const { questions, currentQuestionIndex } = interview;

  const handleQuestionClick = (index: number) => {
    // Navigation logic here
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

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return <Shield className="w-3 h-3 text-emerald-400" />;
      case 'medium': return <Sword className="w-3 h-3 text-amber-400" />;
      case 'hard': return <Target className="w-3 h-3 text-rose-400" />;
      default: return <Shield className="w-3 h-3 text-zinc-400" />;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4 }}
      className="rounded-2xl bg-zinc-900/40 backdrop-blur-md border border-white/10 shadow-xl overflow-hidden"
    >
      {/* Battle Objectives Header */}
      <div className="px-4 py-3 bg-zinc-900/60 border-b border-white/10 flex justify-between items-center">
        <h3 className="font-bold text-zinc-200 flex items-center gap-2 font-mono text-sm uppercase tracking-wider">
          <Target className="w-4 h-4 text-indigo-400" />
          Battle Objectives
        </h3>
        <div className="text-xs text-zinc-500 font-mono">
          {questions.filter(isSolved).length} / {questions.length} CONQUERED
        </div>
      </div>

      {/* Objectives List */}
      <div className="max-h-[320px] overflow-y-auto custom-scrollbar">
        {questions.map((q, idx) => {
          const solved = isSolved(q);
          const current = isCurrent(idx);
          const locked = isLocked(idx);

          return (
            <motion.button
              key={q._id}
              onClick={() => handleQuestionClick(idx)}
              disabled={locked}
              whileHover={!locked ? { x: 4 } : {}}
              className={`
                w-full text-left px-4 py-3 border-b border-white/5 
                transition-all duration-200 
                ${locked ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-zinc-800/30'}
                ${current ? 'bg-gradient-to-r from-indigo-500/10 to-purple-500/5 border-l-4 border-l-indigo-500' : ''}
                ${solved ? 'border-l-4 border-l-emerald-500/50' : 'border-l-4 border-l-transparent'}
              `}
            >
              <div className="flex justify-between items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    {/* Objective number */}
                    <span className={`text-xs font-mono font-bold ${current ? 'text-indigo-400' : 'text-zinc-500'}`}>
                      OBJ-{String(idx + 1).padStart(2, '0')}
                    </span>

                    {/* Type badge */}
                    <span className="text-[10px] px-1.5 py-0.5 rounded border border-zinc-700 text-zinc-400 font-mono uppercase">
                      {q.type}
                    </span>

                    {/* Difficulty with icon */}
                    <span className="text-[10px] px-1.5 py-0.5 rounded border border-zinc-700 text-zinc-400 font-mono flex items-center gap-1">
                      {getDifficultyIcon(q.difficulty)}
                      {q.difficulty}
                    </span>

                    {/* Status badges */}
                    {solved && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 font-mono">
                        <CheckCircle2 className="w-3 h-3" />
                        CONQUERED
                      </span>
                    )}

                    {current && !solved && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1 font-mono animate-pulse">
                        <Play className="w-3 h-3 fill-current" />
                        ACTIVE
                      </span>
                    )}

                    {locked && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800/50 text-zinc-500 border border-zinc-700 flex items-center gap-1 font-mono">
                        <Lock className="w-3 h-3" />
                        LOCKED
                      </span>
                    )}
                  </div>

                  <p className={`text-sm truncate font-mono ${current ? 'text-indigo-200' : 'text-zinc-400'}`}>
                    {q.questionText}
                  </p>
                </div>

                {/* Status icons */}
                {solved && !current && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                )}

                {current && (
                  <Play className="w-5 h-5 text-indigo-400 flex-shrink-0 animate-pulse" />
                )}

                {locked && (
                  <Lock className="w-5 h-5 text-zinc-600 flex-shrink-0" />
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
};

export default QuestionList;