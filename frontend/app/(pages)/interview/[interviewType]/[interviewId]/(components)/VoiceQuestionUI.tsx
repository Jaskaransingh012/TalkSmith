'use client';

import { Question } from "@/types/interview";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, 
  Flame, 
  Zap, 
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Play,
  Square,
  Volume2
} from 'lucide-react';

const PREP_SECONDS = 30;
const SILENCE_NUDGE_MS = 10_000;
const SILENCE_STOP_MS = 7_000;
const SILENCE_THRESHOLD = 10;

type InterviewPhase = 'preparing' | 'recording' | 'evaluating' | 'feedback';

interface ConversationTurn {
  role: 'user' | 'ai';
  audioURL?: string;
  text?: string;
}

export default function VoiceCombatUI({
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
  const [nudgeShown, setNudgeShown] = useState(false);
  const [conversation, setConversation] = useState<ConversationTurn[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const prepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const silenceStartRef = useRef<number | null>(null);
  const hasSpokenRef = useRef(false);
  const animFrameRef = useRef<number | null>(null);

  const clearPrepTimer = () => {
    if (prepTimerRef.current) clearInterval(prepTimerRef.current);
  };
  const cancelAnimFrame = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
  };

  const startSilenceDetection = useCallback((analyser: AnalyserNode) => {
    const data = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128);
        sum += v * v;
      }
      const rms = Math.sqrt(sum / data.length);
      const isSilent = rms < SILENCE_THRESHOLD;
      const now = Date.now();

      if (isSilent) {
        if (silenceStartRef.current === null) silenceStartRef.current = now;
        const silenceDuration = now - silenceStartRef.current;

        if (!hasSpokenRef.current && silenceDuration >= SILENCE_NUDGE_MS) {
          setNudgeShown(true);
        }

        if (hasSpokenRef.current && silenceDuration >= SILENCE_STOP_MS) {
          cancelAnimFrame();
          mediaRecorderRef.current?.stop();
          return;
        }
      } else {
        silenceStartRef.current = null;
        hasSpokenRef.current = true;
        setNudgeShown(false);
      }

      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);
  }, []);

  const startRecording = useCallback(async () => {
    clearPrepTimer();
    setPhase('recording');
    setNudgeShown(false);
    hasSpokenRef.current = false;
    silenceStartRef.current = null;
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      analyserRef.current = analyser;

      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;

      mr.ondataavailable = e => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        cancelAnimFrame();
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        stream.getTracks().forEach(t => t.stop());
        audioCtx.close();

        setConversation(prev => [...prev, { role: 'user', audioURL: url }]);
        setPhase('evaluating');

        setTimeout(() => {
          const isFirstTurn = conversation.length === 0;
          const aiText = isFirstTurn
            ? "Strong opening move! You've identified the core strategy. Now, can you elaborate on how you'd handle resource constraints under heavy load?"
            : "Excellent tactical adjustment! One final challenge—how would you defend against a cascade failure in that scenario?";

          setConversation(prev => [...prev, { role: 'ai', text: aiText }]);
          setPhase('feedback');
        }, 1800);
      };

      mr.start();
      startSilenceDetection(analyser);
    } catch {
      setPhase('preparing');
      alert('Microphone access denied. Enable audio to engage in combat.');
    }
  }, [conversation.length, startSilenceDetection]);

  const stopRecording = () => {
    cancelAnimFrame();
    mediaRecorderRef.current?.stop();
  };

  useEffect(() => {
    if (phase !== 'preparing') return;
    clearPrepTimer();
    prepTimerRef.current = setInterval(() => {
      setPrepTime(prev => {
        if (prev <= 1) {
          clearInterval(prepTimerRef.current!);
          startRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return clearPrepTimer;
  }, [phase, startRecording]);

  useEffect(() => {
    cancelAnimFrame();
    clearPrepTimer();
    setPhase('preparing');
    setPrepTime(PREP_SECONDS);
    setNudgeShown(false);
    setConversation([]);
  }, [currentIndex]);

  return (
    <div className="lg:col-span-2 space-y-6">
      {/* Combat Objective */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-zinc-900/40 backdrop-blur-md border border-white/10 shadow-xl overflow-hidden"
      >
        <div className="px-5 py-4 bg-zinc-900/60 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono text-zinc-400">OBJECTIVE {currentIndex + 1}/{totalQuestions}</span>
            <div className="h-4 w-px bg-zinc-700" />
            <span className="text-xs px-2 py-0.5 rounded-full border border-zinc-600 text-zinc-400 font-mono uppercase">{question.type}</span>
            <span className="text-xs px-2 py-0.5 rounded-full border border-zinc-600 text-zinc-400 font-mono uppercase">{question.difficulty}</span>
          </div>
        </div>
        <div className="p-6">
          <p className="text-xl md:text-2xl font-medium leading-relaxed text-white font-mono">{question.questionText}</p>
        </div>
      </motion.div>

      {/* Voice Combat Panel */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl bg-zinc-900/40 backdrop-blur-md border border-white/10 shadow-xl overflow-hidden"
      >
        <div className="px-5 py-3 bg-zinc-900/60 border-b border-white/10 flex items-center gap-2">
          <Mic className="w-4 h-4 text-indigo-400" />
          <h3 className="font-bold text-zinc-200 font-mono uppercase text-sm tracking-wider">Voice Assault</h3>
        </div>

        <div className="p-6 space-y-4">
          {/* PREP phase */}
          {phase === 'preparing' && (
            <div className="flex flex-col items-center gap-5 py-4">
              <div className="text-sm text-amber-400 font-bold tracking-widest uppercase font-mono flex items-center gap-2">
                <Flame className="w-4 h-4" />
                Prepare Your Strategy
              </div>
              <CircularTimer seconds={prepTime} total={PREP_SECONDS} color="#f59e0b" />
              <p className="text-sm text-zinc-400 text-center max-w-xs font-mono">
                Gather your thoughts. Voice assault deploys automatically when timer reaches zero.
              </p>
              <motion.button
                onClick={startRecording}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-5 py-2 rounded-xl border border-indigo-500/50 text-indigo-400 text-sm hover:bg-indigo-500/10 transition font-mono"
              >
                Skip prep — DEPLOY NOW
              </motion.button>
            </div>
          )}

          {/* RECORDING phase */}
          {phase === 'recording' && (
            <div className="flex flex-col items-center gap-5 py-4">
              <div className="text-sm text-rose-400 font-bold tracking-widest uppercase flex items-center gap-2 font-mono animate-pulse">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                ASSAULT IN PROGRESS
              </div>

              <AnimatePresence>
                {nudgeShown && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="w-full max-w-sm px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm text-center font-mono"
                  >
                    <AlertCircle className="w-4 h-4 inline mr-1" />
                    Deploy your voice—warlord awaits!
                  </motion.div>
                )}
              </AnimatePresence>

              <VoiceWave active={true} />

              <p className="text-xs text-zinc-500 text-center font-mono">
                Auto-terminates after 7 seconds of silence
              </p>

              <motion.button
                onClick={stopRecording}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-6 py-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 hover:bg-rose-500/30 transition flex items-center gap-2 font-mono"
              >
                <Square className="w-4 h-4 fill-current" />
                ABORT
              </motion.button>
            </div>
          )}

          {/* EVALUATING */}
          {phase === 'evaluating' && (
            <div className="flex flex-col items-center gap-4 py-6">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full"
              />
              <p className="text-sm text-zinc-400 font-mono">WARLORD ANALYZING TACTICS...</p>
            </div>
          )}

          {/* CONVERSATION THREAD */}
          {phase === 'feedback' && conversation.length > 0 && (
            <div className="flex flex-col gap-3">
              {conversation.map((turn, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, x: turn.role === 'user' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`flex items-start gap-3 ${turn.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold font-mono ${
                    turn.role === 'ai'
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                      : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  }`}>
                    {turn.role === 'ai' ? 'AI' : 'YOU'}
                  </div>

                  <div className={`flex-1 max-w-[85%] p-3 rounded-xl text-sm border ${
                    turn.role === 'ai'
                      ? 'bg-zinc-900/60 border-purple-500/20 text-zinc-300'
                      : 'bg-zinc-900/40 border-indigo-500/20 text-zinc-300'
                  }`}>
                    {turn.role === 'user' && turn.audioURL && (
                      <audio controls src={turn.audioURL} className="w-full h-8 accent-indigo-500" />
                    )}
                    {turn.role === 'ai' && (
                      <div className="flex items-start gap-2">
                        <Volume2 className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
                        <p>{turn.text}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex justify-center pt-2"
              >
                <motion.button
                  onClick={startRecording}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold shadow-lg shadow-indigo-500/20 transition flex items-center gap-2 font-mono border border-indigo-400/30"
                >
                  <Mic className="w-4 h-4" />
                  COUNTER-ATTACK
                </motion.button>
              </motion.div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
            <motion.button
              onClick={onPrev}
              disabled={currentIndex === 0}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-5 py-2 rounded-xl bg-zinc-800/50 border border-white/10 text-zinc-300 hover:bg-zinc-800 hover:border-indigo-500/30 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 font-mono"
            >
              <ChevronLeft className="w-4 h-4" />
              RETREAT
            </motion.button>
            
            <motion.button
              onClick={onNext}
              disabled={currentIndex === totalQuestions - 1}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-5 py-2 rounded-xl bg-zinc-800/50 border border-white/10 text-zinc-300 hover:bg-zinc-800 hover:border-indigo-500/30 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 font-mono"
            >
              ADVANCE
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </motion.div>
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
        <circle cx="48" cy="48" r={radius} fill="none" stroke="currentColor" strokeWidth="4" className="text-zinc-800" />
        <circle
          cx="48" cy="48" r={radius} fill="none"
          stroke={color} strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s linear' }}
        />
      </svg>
      <span className="text-2xl font-mono font-bold text-white">
        {seconds >= 60 ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : seconds}
      </span>
    </div>
  );
}

function VoiceWave({ active }: { active: boolean }) {
  return (
    <div className="flex items-end gap-[3px] h-8">
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className={`w-1 rounded-full ${active ? 'bg-indigo-400' : 'bg-zinc-600'}`}
          animate={active ? {
            height: [6, 20 + Math.random() * 12, 6],
          } : {}}
          transition={active ? {
            duration: 0.6,
            repeat: Infinity,
            repeatType: "reverse",
            delay: i * 0.05,
          } : {}}
          style={{ height: active ? 6 : 6 }}
        />
      ))}
    </div>
  );
}