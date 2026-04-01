'use client';
import { Interview, Question } from '@/types/interview';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import CodeEditor from './CodeEditor';

type InterviewPhase = 'idle' | 'preparing' | 'recording' | 'recorded' | 'evaluating' | 'feedback';

const PREP_SECONDS = 30;
const RECORD_SECONDS = 120;

function VoiceWave({ active }: { active: boolean }) {
  return (
    <div className="flex items-end gap-[3px] h-8">
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className={`w-1 rounded-full transition-all ${active ? 'bg-blue-400' : 'bg-gray-600'}`}
          style={{
            height: active ? `${20 + Math.sin(i * 0.8) * 12}px` : '6px',
            animation: active ? `wave ${0.6 + i * 0.05}s ease-in-out infinite alternate` : 'none',
            animationDelay: `${i * 0.07}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes wave {
          from { height: 6px; }
          to { height: 28px; }
        }
      `}</style>
    </div>
  );
}

function CircularTimer({ seconds, total, color }: { seconds: number; total: number; color: string }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const progress = (seconds / total) * circumference;

  return (
    <div className="relative w-24 h-24 flex items-center justify-center">
      <svg className="absolute inset-0 -rotate-90" width="96" height="96">
        <circle cx="48" cy="48" r={radius} fill="none" stroke="currentColor" strokeWidth="4" className="text-gray-700" />
        <circle
          cx="48" cy="48" r={radius} fill="none"
          stroke={color} strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s linear' }}
        />
      </svg>
      <span className="text-2xl font-mono font-bold text-gray-100">
        {seconds >= 60 ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : seconds}
      </span>
    </div>
  );
}

function StartInterviewScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="lg:col-span-2">
      <div className="rounded-2xl bg-gray-800/40 backdrop-blur-md border border-gray-700/50 shadow-xl overflow-hidden">
        <div className="p-10 flex flex-col items-center text-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600/30 to-indigo-600/30 border border-blue-500/30 flex items-center justify-center">
            <svg className="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-gray-100 mb-2">Ready to begin?</h2>
            <p className="text-gray-400 max-w-md text-sm leading-relaxed">
              You'll have <span className="text-blue-400 font-medium">30 seconds</span> to prepare your answer,
              then <span className="text-blue-400 font-medium">2 minutes</span> to record your voice response.
              Coding questions will show a code editor instead.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 w-full max-w-sm mt-2">
            {[
              { icon: '⏱', label: 'Prep time', value: '30s' },
              { icon: '🎙', label: 'Record time', value: '2 min' },
              { icon: '🤖', label: 'AI feedback', value: 'Live' },
            ].map(item => (
              <div key={item.label} className="rounded-xl bg-gray-900/50 border border-gray-700/40 p-3 text-center">
                <div className="text-xl mb-1">{item.icon}</div>
                <div className="text-xs text-gray-500 mb-0.5">{item.label}</div>
                <div className="text-sm font-medium text-gray-200">{item.value}</div>
              </div>
            ))}
          </div>

          <div className="bg-gray-900/40 border border-amber-500/20 rounded-xl px-4 py-3 text-xs text-amber-300/80 flex items-start gap-2 max-w-sm w-full">
            <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Make sure your microphone is allowed in browser settings before starting.
          </div>

          <button
            onClick={onStart}
            className="mt-2 px-10 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium shadow-lg shadow-blue-500/20 transition flex items-center gap-2 text-base"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Start Interview
          </button>
        </div>
      </div>
    </div>
  );
}

function VoiceQuestionUI({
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
  const [phase, setPhase] = useState<InterviewPhase>('preparing');
  const [prepTime, setPrepTime] = useState(PREP_SECONDS);
  const [recordTime, setRecordTime] = useState(RECORD_SECONDS);
  const [feedback, setFeedback] = useState('');
  const [audioURL, setAudioURL] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = () => { if (timerRef.current) clearInterval(timerRef.current); };

  const startRecording = useCallback(async () => {
    setPhase('recording');
    setRecordTime(RECORD_SECONDS);
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioURL(URL.createObjectURL(blob));
        stream.getTracks().forEach(t => t.stop());
        setPhase('recorded');
      };
      mr.start();

      timerRef.current = setInterval(() => {
        setRecordTime(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            mr.stop();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch {
      setPhase('preparing');
      alert('Microphone access denied. Please allow microphone and try again.');
    }
  }, []);

  const stopRecording = () => {
    clearTimer();
    mediaRecorderRef.current?.stop();
  };

  const submitForFeedback = () => {
    setPhase('evaluating');
    setTimeout(() => {
      setFeedback("Good answer! You covered the core concepts clearly. To improve further, try including a real-world example and consider edge cases in your explanation.");
      setPhase('feedback');
    }, 1800);
  };

  useEffect(() => {
    setPhase('preparing');
    setPrepTime(PREP_SECONDS);
    setRecordTime(RECORD_SECONDS);
    setAudioURL(null);
    setFeedback('');
  }, [currentIndex]);

  useEffect(() => {
    if (phase !== 'preparing') return;
    clearTimer();
    timerRef.current = setInterval(() => {
      setPrepTime(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          startRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return clearTimer;
  }, [phase, startRecording]);

  return (
    <div className="lg:col-span-2 space-y-6">
      {/* Question */}
      <div className="rounded-2xl bg-gray-800/40 backdrop-blur-md border border-gray-700/50 shadow-xl overflow-hidden">
        <div className="px-5 py-4 bg-gray-900/40 border-b border-gray-700/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono text-gray-400">Question {currentIndex + 1}/{totalQuestions}</span>
            <div className="h-4 w-px bg-gray-700" />
            <span className="text-xs px-2 py-0.5 rounded-full border border-gray-600 text-gray-400">{question.type}</span>
            <span className="text-xs px-2 py-0.5 rounded-full border border-gray-600 text-gray-400">{question.difficulty}</span>
          </div>
          {phase === 'recorded' && (
            <span className="text-xs text-emerald-400 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Recorded
            </span>
          )}
        </div>
        <div className="p-6">
          <p className="text-xl md:text-2xl font-medium leading-relaxed text-gray-100">{question.questionText}</p>
        </div>
      </div>

      {/* Voice Interaction Panel */}
      <div className="rounded-2xl bg-gray-800/40 backdrop-blur-md border border-gray-700/50 shadow-xl overflow-hidden">
        <div className="px-5 py-3 bg-gray-900/40 border-b border-gray-700/50">
          <h3 className="font-medium text-gray-200 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
            Voice Response
          </h3>
        </div>
        <div className="p-6">
          {/* Prep phase */}
          {phase === 'preparing' && (
            <div className="flex flex-col items-center gap-5 py-4">
              <div className="text-sm text-amber-300 font-medium tracking-wide uppercase">Prepare your answer</div>
              <CircularTimer seconds={prepTime} total={PREP_SECONDS} color="#f59e0b" />
              <p className="text-sm text-gray-400 text-center max-w-xs">
                Take a moment to gather your thoughts. Recording will begin automatically when the timer ends.
              </p>
              <button
                onClick={startRecording}
                className="px-5 py-2 rounded-xl border border-blue-500/50 text-blue-400 text-sm hover:bg-blue-500/10 transition"
              >
                Skip prep — start recording now
              </button>
            </div>
          )}

          {/* Recording phase */}
          {phase === 'recording' && (
            <div className="flex flex-col items-center gap-5 py-4">
              <div className="text-sm text-red-400 font-medium tracking-wide uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                Recording
              </div>
              <CircularTimer seconds={recordTime} total={RECORD_SECONDS} color="#f87171" />
              <VoiceWave active={true} />
              <button
                onClick={stopRecording}
                className="px-6 py-2 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 text-sm hover:bg-red-500/30 transition flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
                Stop recording
              </button>
            </div>
          )}

          {/* Recorded / playback phase */}
          {(phase === 'recorded' || phase === 'feedback') && audioURL && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-900/50 border border-gray-700/50">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-200">Recording saved</p>
                  <audio controls src={audioURL} className="w-full h-8 mt-1 accent-blue-500" />
                </div>
              </div>

              {phase === 'feedback' && (
                <div className="p-4 rounded-xl bg-gray-900/60 border border-purple-500/20 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0 text-sm">🤖</div>
                    <div>
                      <p className="text-sm font-medium text-purple-300">AI Feedback</p>
                      <p className="text-sm text-gray-300 mt-1">{feedback}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Evaluating */}
          {phase === 'evaluating' && (
            <div className="flex flex-col items-center gap-4 py-6">
              <svg className="animate-spin h-8 w-8 text-blue-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <p className="text-sm text-gray-400">Evaluating your response...</p>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-6">
            <div className="flex gap-3">
              <button
                onClick={onPrev}
                disabled={currentIndex === 0}
                className="px-5 py-2 rounded-xl bg-gray-700/50 text-gray-300 hover:bg-gray-700 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Previous
              </button>
              <button
                onClick={onNext}
                disabled={currentIndex === totalQuestions - 1}
                className="px-5 py-2 rounded-xl bg-gray-700/50 text-gray-300 hover:bg-gray-700 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
              >
                Next
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {phase === 'recorded' && (
              <button
                onClick={submitForFeedback}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium shadow-lg shadow-blue-500/20 transition flex items-center gap-2"
              >
                Get AI Feedback
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CodingQuestionUI({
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
      setFeedback("Great start! Your solution handles the core logic. Consider edge cases like empty arrays and think about time complexity — O(n) would be optimal here.");
      setPhase('feedback');
    }, 1500);
  };

  return (
    <div className="lg:col-span-2 space-y-6">
      <div className="rounded-2xl bg-gray-800/40 backdrop-blur-md border border-gray-700/50 shadow-xl overflow-hidden">
        <div className="px-5 py-4 bg-gray-900/40 border-b border-gray-700/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono text-gray-400">Question {currentIndex + 1}/{totalQuestions}</span>
            <div className="h-4 w-px bg-gray-700" />
            <span className="text-xs px-2 py-0.5 rounded-full border border-blue-500/40 text-blue-400">coding</span>
            <span className="text-xs px-2 py-0.5 rounded-full border border-gray-600 text-gray-400">{question.difficulty}</span>
          </div>
          {answer && (
            <span className="text-xs text-emerald-400 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Answered
            </span>
          )}
        </div>
        <div className="p-6">
          <p className="text-xl md:text-2xl font-medium leading-relaxed text-gray-100">{question.questionText}</p>
          <div className="mt-3 text-xs text-blue-300/70 flex items-center gap-2">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            Provide your solution in the editor below
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-gray-800/40 backdrop-blur-md border border-gray-700/50 shadow-xl overflow-hidden">
        <div className="px-5 py-3 bg-gray-900/40 border-b border-gray-700/50">
          <h3 className="font-medium text-gray-200 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Your Solution
          </h3>
        </div>
        <div className="p-5">
          <CodeEditor
            value={answer}
            onChange={setAnswer}
            language={codeLanguage}
            onLanguageChange={setCodeLanguage}
          />

          {phase === 'feedback' && (
            <div className="mt-4 p-4 rounded-xl bg-gray-900/60 border border-purple-500/20 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0 text-sm">🤖</div>
                <div>
                  <p className="text-sm font-medium text-purple-300">AI Feedback</p>
                  <p className="text-sm text-gray-300 mt-1">{feedback}</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 mt-6">
            <div className="flex gap-3">
              <button 
                className="px-5 py-2 rounded-xl bg-green-700/50 text-gray-300 hover:bg-gray-700 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2">
                Evaluate
              </button>
              
            </div>
            <button
              onClick={handleSubmit}
              disabled={phase === 'evaluating'}
              className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium shadow-lg shadow-blue-500/20 transition disabled:opacity-60 flex items-center gap-2"
            >
              {phase === 'evaluating' ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Evaluating...
                </>
              ) : 'Submit Answer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuestionCard({ interview }: { interview: Interview }) {
  const [started, setStarted] = useState(false);
  const [questions] = useState<Question[]>(() =>
    interview.questions.map(q => ({ ...q, userAnswer: '' }))
  );
  const [currentIndex, setCurrentIndex] = useState(0);

  if (interview.currentQuestionIndex === -1 && !started) {
    return <StartInterviewScreen onStart={() => setStarted(true)} />;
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
      <CodingQuestionUI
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