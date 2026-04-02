'use client';

import { Interview, Question } from '@/types/interview';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import CodeEditor from './CodeEditor';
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
  CheckCircle2
} from 'lucide-react';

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
function CodingCombatUI({
  question,
  currentIndex,
  totalQuestions,
  onNext,
  onPrev,
}: {
  question: Question;
  currentIndex: number;
  totalQuestions: number;
  onNext: () => void;
  onPrev: () => void;
}) {
  const [answer, setAnswer] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('javascript');
  const [phase, setPhase] = useState<'idle' | 'evaluating' | 'feedback'>('idle');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setAnswer('');
    setPhase('idle');
    setFeedback('');
  }, [currentIndex]);

  const handleSubmit = () => {
    setPhase('evaluating');
    setTimeout(() => {
      setFeedback("Excellent tactics! Your solution demonstrates solid algorithmic thinking. Consider edge case defenses and optimize for O(n) time complexity to achieve maximum combat efficiency.");
      setPhase('feedback');
    }, 1500);
  };

  const handleEvaluate = async() => {
    console.log(question.questionText);
    const response = await axios.post('http://localhost:8080/api/evaluate/evaluate-code',{
      question: question.questionText,
      code: answer
    })
    console.log(response);
  }

  return (
    <div className="lg:col-span-2 space-y-6">
      {/* Combat Objective Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-zinc-900/40 backdrop-blur-md border border-white/10 shadow-xl overflow-hidden"
      >
        <div className="px-5 py-4 bg-zinc-900/60 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono text-zinc-400">OBJECTIVE {currentIndex + 1}/{totalQuestions}</span>
            <div className="h-4 w-px bg-zinc-700" />
            <span className="text-xs px-2 py-0.5 rounded-full border border-indigo-500/40 text-indigo-400 font-mono">CODING</span>
            <span className="text-xs px-2 py-0.5 rounded-full border border-zinc-600 text-zinc-400 font-mono uppercase">{question.difficulty}</span>
          </div>
          {answer && (
            <span className="text-xs text-emerald-400 flex items-center gap-1 font-mono">
              <CheckCircle2 className="w-3 h-3" />
              COMPLETE
            </span>
          )}
        </div>
        <div className="p-6">
          <p className="text-xl md:text-2xl font-medium leading-relaxed text-white font-mono">{question.questionText}</p>
          <div className="mt-3 text-xs text-indigo-300/70 flex items-center gap-2 font-mono">
            <Terminal className="w-3.5 h-3.5" />
            Deploy your solution in the combat terminal below
          </div>
        </div>
      </motion.div>

      {/* Combat Terminal */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl bg-zinc-900/40 backdrop-blur-md border border-white/10 shadow-xl overflow-hidden"
      >
        <div className="px-5 py-3 bg-zinc-900/60 border-b border-white/10 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <h3 className="font-medium text-zinc-200 font-mono">Combat Terminal</h3>
        </div>
        <div className="p-5">
          <CodeEditor
            value={answer}
            onChange={setAnswer}
            language={codeLanguage}
            onLanguageChange={setCodeLanguage}
          />

          <AnimatePresence>
            {phase === 'feedback' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 p-4 rounded-xl bg-zinc-900/60 border border-purple-500/20"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0 text-sm">🤖</div>
                  <div>
                    <p className="text-sm font-bold text-purple-300 font-mono mb-1">WARLORD FEEDBACK</p>
                    <p className="text-sm text-zinc-300">{feedback}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-6">
            <div className="flex gap-3">
              <motion.button 
                onClick={handleEvaluate}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition font-mono text-sm flex items-center gap-2"
              >
                <Target className="w-4 h-4" />
                EVALUATE
              </motion.button>
            </div>
            
            <motion.button
              onClick={handleSubmit}
              disabled={phase === 'evaluating'}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-6 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold shadow-lg shadow-indigo-500/20 transition disabled:opacity-60 flex items-center gap-2 font-mono border border-indigo-400/30"
            >
              {phase === 'evaluating' ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 border-2 border-transparent border-t-white rounded-full"
                  />
                  ANALYZING...
                </>
              ) : (
                <>
                  <Flame className="w-4 h-4" />
                  SUBMIT
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Navigation */}
      <div className="flex items-center justify-between gap-3">
        <motion.button
          onClick={onPrev}
          disabled={currentIndex === 0}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="px-5 py-2 rounded-xl bg-zinc-800/50 border border-white/10 text-zinc-300 hover:bg-zinc-800 hover:border-indigo-500/30 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 font-mono"
        >
          <ChevronLeft className="w-4 h-4" />
          PREV
        </motion.button>
        
        <motion.button
          onClick={onNext}
          disabled={currentIndex === totalQuestions - 1}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="px-5 py-2 rounded-xl bg-zinc-800/50 border border-white/10 text-zinc-300 hover:bg-zinc-800 hover:border-indigo-500/30 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 font-mono"
        >
          NEXT
          <ChevronRight className="w-4 h-4" />
        </motion.button>
      </div>
    </div>
  );
}

// ============================================================================
// Main QuestionCard Component
// ============================================================================
function QuestionCard({ interview }: { interview: Interview }) {
  const [started, setStarted] = useState(false);
  const [questions] = useState<Question[]>(() =>
    interview.questions.map(q => ({ ...q, userAnswer: '' }))
  );
  const [currentIndex, setCurrentIndex] = useState(1);

  if (interview.currentQuestionIndex === -1 && !started) {
    return <StartBattleScreen onStart={() => setStarted(true)} />;
  }

  const currentQuestion = questions[currentIndex];
  const isCoding = currentQuestion.type === 'coding';

  const goToNext = () => {
    if (currentIndex < questions.length - 1) setCurrentIndex(i => i + 1);
  };
  const goToPrev = () => {
    if (currentIndex > 0) setCurrentIndex(i => i - 1);
  };

  if (isCoding) {
    return (
      <CodingCombatUI
        question={currentQuestion}
        currentIndex={currentIndex}
        totalQuestions={questions.length}
        onNext={goToNext}
        onPrev={goToPrev}
      />
    );
  }

  return (
    <VoiceQuestionUI
      question={currentQuestion}
      currentIndex={currentIndex}
      totalQuestions={questions.length}
      onNext={goToNext}
      onPrev={goToPrev}
    />
  );
}

export default QuestionCard;