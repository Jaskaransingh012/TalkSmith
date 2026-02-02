"use client";

import { motion, AnimatePresence } from "framer-motion";
import { DraftBorder } from "./draft-border";
import { InterviewState, Question } from "@/.next/types/Interview";
import { CodeEditor } from "./code-editor";
import { FeedbackSignals } from "./feedback-signals";

interface QuestionPanelProps {
  state: InterviewState;
  onCodeChange: (code: string) => void;
}

export function QuestionPanel({ state, onCodeChange }: QuestionPanelProps) {
  const { currentQuestion, feedbackEnabled, metrics } = state;
  const isCodeQuestion = currentQuestion?.type === "coding";

  return (
    <div className="h-full flex flex-col">
      {/* Question Area */}
      <div className="flex-1 flex flex-col gap-6">
        {/* Progress */}
        <div className="flex items-center gap-3 px-1">
          {[...Array(state.totalQuestions)].map((_, i) => (
            <div
              key={i}
              className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${
                i < state.progress ? "bg-graphite-800" : "bg-graphite-200"
              }`}
            />
          ))}
          <span className="ml-auto text-xs text-graphite-500 font-mono">
            {state.progress}/{state.totalQuestions}
          </span>
        </div>

        {/* Question Text */}
        <DraftBorder className="bg-white" animate={true}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            key={currentQuestion?.id}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-mono text-graphite-400 uppercase tracking-wider">
                {currentQuestion?.type}
              </span>
              <div className="flex-1 h-px bg-graphite-100" />
            </div>
            
            <h1 className="text-xl md:text-2xl font-sans text-graphite-800 leading-relaxed">
              {currentQuestion?.text}
            </h1>

            {currentQuestion?.type === "coding" && (
              <p className="text-sm text-graphite-500 font-mono mt-4">
                Language: {currentQuestion.language}
              </p>
            )}
          </motion.div>
        </DraftBorder>

        {/* Feedback Signals */}
        {feedbackEnabled && (
          <FeedbackSignals metrics={metrics} />
        )}

        {/* Code Editor - Conditional */}
        <AnimatePresence>
          {isCodeQuestion && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="overflow-hidden flex-1"
            >
              <CodeEditor
                language={currentQuestion.language || "javascript"}
                starterCode={currentQuestion.starterCode}
                onChange={onCodeChange}
                readOnly={state.status === "evaluating"}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {!isCodeQuestion && (
          <div className="flex-1 flex items-center justify-center text-graphite-400 border border-dashed border-graphite-200 rounded-sm">
            <span className="text-sm font-mono">Respond verbally or via microphone</span>
          </div>
        )}
      </div>
    </div>
  );
}