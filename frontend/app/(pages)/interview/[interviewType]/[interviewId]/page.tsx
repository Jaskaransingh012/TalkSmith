"use client";

import { useState, useCallback } from "react";
import { AIPanel } from "@/components/interview/ai-panel";
import { QuestionPanel } from "@/components/interview/question-panel";
import { UtilityBar } from "@/components/interview/utility-bar";
import { InterviewState, Question } from "@/.next/types/Interview";

// Sample questions for demonstration
const sampleQuestions: Question[] = [
  {
    id: "1",
    type: "conceptual",
    text: "Explain the trade-offs between consistency and availability in distributed systems. When would you prioritize one over the other?",
  },
  {
    id: "2",
    type: "coding",
    text: "Implement a function to detect if a linked list has a cycle. Optimize for both time and space complexity.",
    language: "python",
    starterCode: "class ListNode:\n    def __init__(self, x):\n        self.val = x\n        self.next = None\n\ndef has_cycle(head):\n    # Your implementation here\n    pass",
  },
  {
    id: "3",
    type: "behavioral",
    text: "Describe a situation where you had to make a significant technical decision without complete information. How did you approach it?",
  },
];

export default function InterviewPage() {
  const [state, setState] = useState<InterviewState>({
    currentQuestion: sampleQuestions[0],
    status: "listening",
    isSpeaking: false,
    feedbackEnabled: true,
    metrics: {
      clarity: 85,
      confidence: 72,
      structure: 90,
    },
    progress: 1,
    totalQuestions: 3,
  });

  const [controls, setControls] = useState({
    mic: true,
    camera: true,
  });

  // Simulate question changes for demo
  const nextQuestion = useCallback(() => {
    const nextIndex = (sampleQuestions.findIndex(q => q.id === state.currentQuestion?.id) + 1) % sampleQuestions.length;
    setState(prev => ({
      ...prev,
      currentQuestion: sampleQuestions[nextIndex],
      progress: nextIndex + 1,
      status: "thinking",
    }));
    
    setTimeout(() => {
      setState(prev => ({ ...prev, status: "listening" }));
    }, 1500);
  }, [state.currentQuestion]);

  const handleCodeChange = useCallback((code: string) => {
    console.log("Code updated:", code);
  }, []);

  return (
    <main className="min-h-screen bg-white text-graphite-900 font-sans selection:bg-graphite-200">
      {/* Subtle grid background */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(to right, #000 1px, transparent 1px),
                           linear-gradient(to bottom, #000 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      />

      <div className="relative h-screen p-6 md:p-8 pb-32">
        <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto">
          {/* Left Panel - AI Interviewer */}
          <div className="lg:col-span-4 h-full min-h-[400px]">
            <AIPanel 
              status={state.status} 
              isSpeaking={state.status === "analyzing"} 
            />
          </div>

          {/* Right Panel - Content */}
          <div className="lg:col-span-8 h-full">
            <QuestionPanel 
              state={state} 
              onCodeChange={handleCodeChange} 
            />
          </div>
        </div>
      </div>

      {/* Utility Bar */}
      <UtilityBar
        isMicOn={controls.mic}
        isCameraOn={controls.camera}
        onToggleMic={() => setControls(c => ({ ...c, mic: !c.mic }))}
        onToggleCamera={() => setControls(c => ({ ...c, camera: !c.camera }))}
        onPause={() => console.log("Paused")}
        onEnd={() => console.log("Ended")}
      />

      {/* Debug Controls - Remove in production */}
      <div className="fixed top-4 right-4 flex gap-2">
        <button
          onClick={nextQuestion}
          className="px-3 py-1.5 text-xs font-mono border border-graphite-300 hover:bg-graphite-50 rounded-sm transition-colors"
        >
          Next Question
        </button>
        <button
          onClick={() => setState(s => ({ ...s, status: s.status === "thinking" ? "listening" : "thinking" })) }
          className="px-3 py-1.5 text-xs font-mono border border-graphite-300 hover:bg-graphite-50 rounded-sm transition-colors"
        >
          Toggle Thinking
        </button>
      </div>
    </main>
  );
}