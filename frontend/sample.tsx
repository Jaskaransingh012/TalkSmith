'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// @ts-ignore
import AiAvatar from '@/components/AiAvatar';
import {
  Mic,
  Square,
  Play,
  ChevronRight,
  ChevronLeft,
  Zap,
  Clock,
  AlertCircle,
  Volume2,
  CheckCircle2,
  XCircle,
  Brain,
  Target,
  Sword,
  MessageCircle,
  Star,
  Sparkles,
  Crown
} from 'lucide-react';

interface Question {
  _id: string;
  questionText: string;
  type: 'coding' | 'conceptual' | 'behavioral';
  difficulty: 'easy' | 'medium' | 'hard';
  userAnswer: string;
  feedback: string;
  score: number | null;
}

interface InterviewTurn {
  role: 'ai' | 'user';
  text?: string;
  audioUrl?: string;
  timestamp: number;
}

// Configuration
const CONFIG = {
  PREP_TIME: 30,
  SILENCE_NUDGE_MS: 8000,
  SILENCE_STOP_MS: 5000,
  SILENCE_THRESHOLD: 12,
  MAX_CROSS_QUESTIONS: 4,
  MIN_ANSWER_DURATION: 3000,
  AI_RESPONSE_DELAY: 2000
};

type InterviewPhase = 'intro' | 'prep' | 'question' | 'recording' | 'evaluating' | 'feedback' | 'complete';

const MOCK_QUESTIONS: Question[] = [
  {
    _id: '1',
    questionText: "Tell me about a time when you had to deal with a difficult team member. How did you handle the situation?",
    type: 'behavioral',
    difficulty: 'medium',
    userAnswer: '',
    feedback: '',
    score: null
  },
  {
    _id: '2',
    questionText: "Explain the difference between a stack and a queue. When would you choose one over the other?",
    type: 'conceptual',
    difficulty: 'easy',
    userAnswer: '',
    feedback: '',
    score: null
  },
  {
    _id: '3',
    questionText: "Describe a scenario where you'd use a hash map over an array. What are the trade-offs?",
    type: 'conceptual',
    difficulty: 'medium',
    userAnswer: '',
    feedback: '',
    score: null
  }
];

const CROSS_QUESTIONS: Record<number, string[]> = {
  0: [
    "Can you provide a specific example of that approach?",
    "What was the outcome of that situation?",
    "How did your solution impact the team?",
    "What would you do differently if faced with a similar situation?"
  ],
  1: [
    "Can you think of a real-world application where a queue would be essential?",
    "What about priority queues - have you used them before?",
    "How would you implement a stack using two queues?",
    "What's the space complexity of a stack implementation?"
  ],
  2: [
    "What about collisions in hash maps - how would you handle them?",
    "Can you think of a case where array access is actually faster?",
    "How does the hash function affect performance?",
    "What's the worst-case time complexity for hash map operations?"
  ]
};

const AI_RESPONSES: Record<number, string[]> = {
  0: [
    "Great response! You showed strong interpersonal skills.",
    "Interesting perspective. Let's dive deeper into your problem-solving approach.",
    "Good example. Now, let's explore a technical scenario.",
    "Excellent! I think you have the skills we're looking for."
  ],
  1: [
    "Perfect explanation! You clearly understand data structures.",
    "Good comparison. Let me ask you about implementation details.",
    "Nice work! Let's apply this to a real problem.",
    "Very good! You're demonstrating solid fundamentals."
  ],
  2: [
    "Excellent analysis of the trade-offs! You're thinking like a senior engineer.",
    "Great insight! Let me probe a bit deeper.",
    "Impressive! Your understanding of performance characteristics is solid.",
    "Outstanding! You've convinced me with your reasoning."
  ]
};

export default function InterviewBattlePage() {
  const [phase, setPhase] = useState<InterviewPhase>('intro');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions] = useState<Question[]>(MOCK_QUESTIONS);
  const [prepTime, setPrepTime] = useState(CONFIG.PREP_TIME);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [conversation, setConversation] = useState<InterviewTurn[]>([]);
  const [crossQuestionCount, setCrossQuestionCount] = useState(0);
  const [aiCurrentMessage, setAiCurrentMessage] = useState('');
  const [recordingStartTime, setRecordingStartTime] = useState<number>(0);
  const [isSatisfied, setIsSatisfied] = useState(false);
  const [showNudge, setShowNudge] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [totalScore, setTotalScore] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const silenceStartRef = useRef<number | null>(null);
  const hasSpokenRef = useRef(false);
  const animationFrameRef = useRef<number | null>(null);
  const prepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentQuestion = questions[currentQuestionIndex];

  // Clear all timers
  const clearTimers = useCallback(() => {
    if (prepTimerRef.current) clearInterval(prepTimerRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
  }, []);

  // Check AI satisfaction
  const checkAISatisfaction = useCallback(() => {
    const userTurns = conversation.filter(t => t.role === 'user');
    if (userTurns.length === 0) return false;
    const baseSatisfaction = userTurns.length >= 2;
    const crossQuestionBonus = crossQuestionCount >= 2;
    const timeBonus = (Date.now() - recordingStartTime) > CONFIG.MIN_ANSWER_DURATION;
    return baseSatisfaction && (crossQuestionBonus || timeBonus);
  }, [conversation, crossQuestionCount, recordingStartTime]);

  // Start silence detection
  const startSilenceDetection = useCallback((analyser: AnalyserNode) => {
    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = data[i] - 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / data.length);
      const normalizedLevel = Math.min(100, (rms / 50) * 100);
      setAudioLevel(normalizedLevel);
      const isSilent = rms < CONFIG.SILENCE_THRESHOLD;
      const now = Date.now();

      if (isSilent) {
        if (silenceStartRef.current === null) {
          silenceStartRef.current = now;
        }
        const silenceDuration = now - silenceStartRef.current;

        if (!hasSpokenRef.current && silenceDuration >= CONFIG.SILENCE_NUDGE_MS) {
          setShowNudge(true);
        }

        if (hasSpokenRef.current && silenceDuration >= CONFIG.SILENCE_STOP_MS) {
          stopRecording();
          return;
        }
      } else {
        silenceStartRef.current = null;
        hasSpokenRef.current = true;
        setShowNudge(false);
      }

      animationFrameRef.current = requestAnimationFrame(tick);
    };
    animationFrameRef.current = requestAnimationFrame(tick);
  }, []);

  // Stop recording function
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    clearTimers();
  }, [clearTimers]);

  // Start recording
  const startRecording = useCallback(async () => {
    clearTimers();
    setPhase('recording');
    setIsRecording(true);
    setIsListening(true);
    setShowNudge(false);
    hasSpokenRef.current = false;
    silenceStartRef.current = null;
    chunksRef.current = [];
    setRecordingStartTime(Date.now());

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        clearTimers();
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        stream.getTracks().forEach(t => t.stop());

        setIsRecording(false);
        setIsListening(false);
        setAudioLevel(0);

        setConversation(prev => [...prev, { role: 'user', audioUrl: url, timestamp: Date.now() }]);
        setPhase('evaluating');
        processAIResponse();
      };

      mr.start();
      startSilenceDetection(analyser);
    } catch (error) {
      console.error('Microphone access error:', error);
      setPhase('prep');
      alert('Microphone access denied. Please enable audio to continue.');
    }
  }, [clearTimers, startSilenceDetection]);

  // Process AI response
  const processAIResponse = useCallback(() => {
    setTimeout(() => {
      const satisfaction = checkAISatisfaction();
      setIsSatisfied(satisfaction);
      setIsSpeaking(true);
      setPhase('feedback');

      if (satisfaction) {
        setTotalScore(prev => prev + 1);
        const responses = AI_RESPONSES[currentQuestionIndex] || AI_RESPONSES[0];
        const aiMessage = responses[Math.min(crossQuestionCount, responses.length - 1)];

        setAiCurrentMessage(aiMessage);
        setConversation(prev => [...prev, { role: 'ai', text: aiMessage, timestamp: Date.now() }]);

        setTimeout(() => {
          setIsSpeaking(false);
          setAiCurrentMessage('');

          setTimeout(() => {
            if (currentQuestionIndex < questions.length - 1) {
              setCurrentQuestionIndex(prev => prev + 1);
              setCrossQuestionCount(0);
              setConversation([]);
              setPhase('prep');
              setPrepTime(CONFIG.PREP_TIME);
            } else {
              setPhase('complete');
            }
          }, 1500);
        }, 3000);
      } else {
        const crossQuestions = CROSS_QUESTIONS[currentQuestionIndex] || CROSS_QUESTIONS[0];

        if (crossQuestionCount < CONFIG.MAX_CROSS_QUESTIONS) {
          const crossQuestion = crossQuestions[crossQuestionCount];
          setAiCurrentMessage(crossQuestion);
          setConversation(prev => [...prev, { role: 'ai', text: crossQuestion, timestamp: Date.now() }]);
          setCrossQuestionCount(prev => prev + 1);

          setTimeout(() => {
            setIsSpeaking(false);
            setAiCurrentMessage('');

            setTimeout(() => {
              setPhase('question');
              setIsListening(true);
            }, 1000);
          }, 2500);
        } else {
          const aiMessage = "I think I have enough information to evaluate your response. Let's move on.";
          setAiCurrentMessage(aiMessage);
          setConversation(prev => [...prev, { role: 'ai', text: aiMessage, timestamp: Date.now() }]);

          setTimeout(() => {
            setIsSpeaking(false);
            setAiCurrentMessage('');

            setTimeout(() => {
              if (currentQuestionIndex < questions.length - 1) {
                setCurrentQuestionIndex(prev => prev + 1);
                setCrossQuestionCount(0);
                setConversation([]);
                setPhase('prep');
                setPrepTime(CONFIG.PREP_TIME);
              } else {
                setPhase('complete');
              }
            }, 1500);
          }, 3000);
        }
      }
    }, CONFIG.AI_RESPONSE_DELAY);
  }, [checkAISatisfaction, currentQuestionIndex, crossQuestionCount, questions.length]);

  // Prep timer
  useEffect(() => {
    if (phase !== 'prep') return;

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

    return () => {
      if (prepTimerRef.current) clearInterval(prepTimerRef.current);
    };
  }, [phase, startRecording]);

  // Initialize question
  useEffect(() => {
    if (currentQuestion && phase === 'intro') return;

    if (currentQuestion) {
      setAiCurrentMessage(`Question ${currentQuestionIndex + 1}: ${currentQuestion.questionText}`);
      setIsSpeaking(true);

      setTimeout(() => {
        setIsSpeaking(false);
        setAiCurrentMessage('');
        setPhase('prep');
      }, 4000);
    }
  }, [currentQuestionIndex, phase]);

  // Reset on question change
  useEffect(() => {
    clearTimers();
    setPhase('question');
    setPrepTime(CONFIG.PREP_TIME);
    setConversation([]);
    setCrossQuestionCount(0);
    setIsSatisfied(false);
  }, [currentQuestionIndex, clearTimers]);

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 relative overflow-hidden selection:bg-indigo-500/30">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-transparent to-purple-900/20" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>

      {/* Animated Grid Lines */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={`h-${i}`}
            className="absolute h-px bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent"
            style={{ top: `${i * 7}%`, left: 0, width: '100%' }}
            animate={{
              opacity: [0.1, 0.4, 0.1],
              x: [-200, 200]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              delay: i * 0.3
            }}
          />
        ))}
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={`v-${i}`}
            className="absolute w-px bg-gradient-to-b from-transparent via-purple-500/20 to-transparent"
            style={{ left: `${i * 11}%`, top: 0, height: '100%' }}
            animate={{
              opacity: [0.1, 0.3, 0.1],
              y: [-100, 100]
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              delay: i * 0.4
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <motion.div
            className="flex items-center justify-center gap-4 mb-3"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/40 rotate-12">
              <Sword className="w-7 h-7 text-white -rotate-12" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white via-indigo-200 to-purple-200 bg-clip-text text-transparent font-mono tracking-tight">
              AI Interviewer
            </h1>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/40 -rotate-12">
              <Sword className="w-7 h-7 text-white rotate-12" />
            </div>
          </motion.div>
          <motion.p
            className="text-zinc-400 font-mono text-sm md:text-base"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Real-time voice interview with intelligent cross-examination
          </motion.p>
        </motion.div>

        {/* Score Display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex justify-center mb-6"
        >
          <div className="px-6 py-2 rounded-2xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 backdrop-blur flex items-center gap-3">
            <Crown className="w-5 h-5 text-amber-400" />
            <span className="text-sm font-mono text-zinc-300">Score:</span>
            <span className="text-xl font-bold font-mono text-amber-400">{totalScore}/{questions.length}</span>
            <div className="flex gap-1">
              {[...Array(questions.length)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className={`w-2 h-2 rounded-full ${i < totalScore ? 'bg-amber-400' : 'bg-zinc-700'}`}
                />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Main Interview Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl bg-zinc-900/60 backdrop-blur-xl border border-white/10 shadow-2xl shadow-indigo-500/10 overflow-hidden"
        >
          {/* Progress Bar */}
          <div className="h-1.5 bg-zinc-800 relative overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
              animate={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
            <motion.div
              className="absolute top-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
              animate={{ x: [-200, 400] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </div>

          <div className="p-6 md:p-8">
            {/* AI Avatar Section */}
            <div className="flex flex-col lg:flex-row gap-8 items-center">
              {/* Avatar */}
              <motion.div
                initial={{ opacity: 0, x: -50, scale: 0.8 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                className="flex-shrink-0"
              >
                <div className="relative">
                  {/* Glow effect behind avatar */}
                  <motion.div
                    className="absolute inset-0 rounded-full bg-gradient-to-br from-indigo-500/40 to-purple-500/40 blur-2xl"
                    animate={isSpeaking ? { scale: [1, 1.3, 1], opacity: [0.4, 0.6, 0.4] } : {}}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                  <AiAvatar
                    isSpeaking={isSpeaking}
                    isListening={isListening}
                    currentMessage={aiCurrentMessage}
                    status={isSpeaking ? 'speaking' : isListening ? 'listening' : 'idle'}
                    showMessage={false}
                  />
                </div>
              </motion.div>

              {/* Question/Status Area */}
              <div className="flex-1 space-y-6 w-full">
                {/* Current Question Display */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentQuestion?._id}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    className="p-5 md:p-6 rounded-2xl bg-gradient-to-br from-zinc-900/80 to-zinc-800/50 border border-white/10 relative overflow-hidden"
                  >
                    {/* Background decoration */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-full blur-2xl" />

                    <div className="relative">
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <span className="px-3 py-1 rounded-full text-xs font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                          <Target className="w-3 h-3" />
                          Question {currentQuestionIndex + 1} of {questions.length}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-mono border ${
                          currentQuestion?.difficulty === 'easy' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                          currentQuestion?.difficulty === 'medium' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                          'bg-rose-500/20 text-rose-300 border-rose-500/30'
                        }`}>
                          {currentQuestion?.difficulty}
                        </span>
                        <span className="px-3 py-1 rounded-full text-xs font-mono bg-zinc-800 text-zinc-400 border border-zinc-700 flex items-center gap-1">
                          <Brain className="w-3 h-3" />
                          {currentQuestion?.type}
                        </span>
                      </div>
                      <p className="text-lg md:text-xl text-white font-mono leading-relaxed">
                        {currentQuestion?.questionText}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Phase-specific UI */}
                <AnimatePresence mode="wait">
                  {phase === 'intro' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-8 md:py-12 space-y-6"
                    >
                      <motion.div
                        animate={{ rotate: [0, 5, -5, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Brain className="w-20 h-20 mx-auto text-indigo-400" />
                      </motion.div>
                      <div>
                        <h3 className="text-2xl md:text-3xl font-bold text-white mb-2 font-mono">Ready for Your Interview?</h3>
                        <p className="text-zinc-400 font-mono max-w-md mx-auto text-sm md:text-base">
                          Experience a realistic AI-powered interview with intelligent cross-examination.
                          The AI will ask follow-up questions based on your responses.
                        </p>
                      </div>
                      <div className="flex flex-wrap justify-center gap-3 md:gap-4">
                        {[
                          { icon: Mic, label: 'Voice Response', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                          { icon: Brain, label: 'AI Analysis', color: 'text-purple-400', bg: 'bg-purple-500/10' },
                          { icon: MessageCircle, label: 'Cross-Question', color: 'text-amber-400', bg: 'bg-amber-500/10' }
                        ].map((item) => (
                          <motion.div
                            key={item.label}
                            whileHover={{ scale: 1.05, y: -2 }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl ${item.bg} border border-white/10`}
                          >
                            <item.icon className={`w-4 h-4 ${item.color}`} />
                            <span className="text-sm text-zinc-300 font-mono">{item.label}</span>
                          </motion.div>
                        ))}
                      </div>
                      <motion.button
                        onClick={() => {
                          setPhase('question');
                          setIsSpeaking(true);
                          setAiCurrentMessage(`Question 1: ${currentQuestion?.questionText}`);
                        }}
                        whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(99, 102, 241, 0.5)' }}
                        whileTap={{ scale: 0.98 }}
                        className="px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-lg shadow-lg shadow-indigo-500/30 flex items-center gap-3 mx-auto font-mono border border-indigo-400/30"
                      >
                        <Play className="w-6 h-6 fill-current" />
                        Begin Interview
                      </motion.button>
                    </motion.div>
                  )}

                  {phase === 'prep' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-8 space-y-6"
                    >
                      <div className="flex items-center justify-center gap-3">
                        <Clock className="w-6 h-6 text-amber-400" />
                        <span className="text-xl font-bold text-amber-400 font-mono">Prep Time</span>
                      </div>
                      <div className="relative w-32 h-32 mx-auto">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="45" fill="none" stroke="#27272a" strokeWidth="6" />
                          <motion.circle
                            cx="50" cy="50" r="45" fill="none"
                            stroke="#f59e0b" strokeWidth="6"
                            strokeDasharray={283}
                            strokeDashoffset={283 - (prepTime / CONFIG.PREP_TIME) * 283}
                            strokeLinecap="round"
                            initial={{ strokeDashoffset: 283 }}
                            animate={{ strokeDashoffset: 283 - (prepTime / CONFIG.PREP_TIME) * 283 }}
                            transition={{ duration: 0.5 }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <motion.span
                            className="text-4xl font-bold text-white font-mono"
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ duration: 0.5, repeat: Infinity }}
                          >
                            {prepTime}
                          </motion.span>
                        </div>
                      </div>
                      <p className="text-zinc-400 font-mono text-sm">Prepare your thoughts...</p>
                      <motion.button
                        onClick={startRecording}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="px-6 py-3 rounded-xl border border-indigo-500/50 text-indigo-400 font-mono flex items-center gap-2 mx-auto bg-indigo-500/10"
                      >
                        <Mic className="w-4 h-4" />
                        Skip & Start Recording
                      </motion.button>
                    </motion.div>
                  )}

                  {phase === 'question' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-8 space-y-6"
                    >
                      <motion.div
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="flex items-center justify-center gap-3"
                      >
                        <motion.div
                          animate={{ opacity: [1, 0.3, 1] }}
                          transition={{ duration: 0.5, repeat: Infinity }}
                          className="w-3 h-3 rounded-full bg-rose-500"
                        />
                        <Mic className="w-8 h-8 text-rose-400" />
                        <span className="text-xl font-bold text-rose-400 font-mono">Recording Active</span>
                      </motion.div>

                      {/* Audio Level Visualizer */}
                      <div className="flex items-end justify-center gap-1 h-20">
                        {[...Array(24)].map((_, i) => (
                          <motion.div
                            key={i}
                            className="w-2 md:w-3 rounded-full bg-gradient-to-t from-indigo-500 to-purple-500"
                            animate={{
                              height: audioLevel > (i * 4) ? [12, 50 + Math.random() * 30, 12] : 12
                            }}
                            transition={{
                              duration: 0.15,
                              repeat: audioLevel > (i * 4) ? Infinity : 0
                            }}
                          />
                        ))}
                      </div>

                      <AnimatePresence>
                        {showNudge && (
                          <motion.div
                            initial={{ opacity: 0, y: -20, scale: 0.8 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -20, scale: 0.8 }}
                            className="px-6 py-4 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center gap-3 font-mono text-lg"
                          >
                            <motion.div
                              animate={{ rotate: [0, 10, -10, 0] }}
                              transition={{ duration: 0.5, repeat: Infinity }}
                            >
                              <AlertCircle className="w-6 h-6" />
                            </motion.div>
                            Start speaking - AI is listening!
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="text-sm text-zinc-500 font-mono">
                        Auto-stops after {CONFIG.SILENCE_STOP_MS / 1000}s of silence
                      </div>

                      <motion.button
                        onClick={stopRecording}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="px-6 py-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 font-mono flex items-center gap-2 mx-auto"
                      >
                        <Square className="w-4 h-4 fill-current" />
                        Stop Recording
                      </motion.button>
                    </motion.div>
                  )}

                  {phase === 'evaluating' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-12 space-y-4"
                    >
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-16 h-16 mx-auto border-4 border-indigo-500/30 border-t-indigo-500 rounded-full"
                      />
                      <motion.div
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        <p className="text-lg text-zinc-300 font-mono">AI is analyzing your response...</p>
                      </motion.div>
                    </motion.div>
                  )}

                  {phase === 'feedback' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-4"
                    >
                      {/* Conversation Thread */}
                      <div className="space-y-4 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
                        <AnimatePresence>
                          {conversation.map((turn, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, x: turn.role === 'user' ? 30 : -30 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ type: 'spring', damping: 20 }}
                              className={`flex ${turn.role === 'user' ? 'flex-row-reverse' : ''} gap-3`}
                            >
                              <motion.div
                                className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 font-bold font-mono text-sm ${
                                  turn.role === 'ai'
                                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30'
                                    : 'bg-gradient-to-br from-emerald-500 to-cyan-600 text-white shadow-lg shadow-emerald-500/30'
                                }`}
                                animate={turn.role === 'ai' ? {
                                  scale: [1, 1.1, 1],
                                  rotate: [0, 2, -2, 0]
                                } : {}}
                                transition={{ duration: 1, repeat: Infinity }}
                              >
                                {turn.role === 'ai' ? 'AI' : 'YOU'}
                              </motion.div>
                              <div className={`flex-1 p-4 rounded-2xl ${
                                turn.role === 'ai'
                                  ? 'bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/30 shadow-lg shadow-indigo-500/10'
                                  : 'bg-gradient-to-br from-emerald-900/40 to-cyan-900/40 border border-emerald-500/30 shadow-lg shadow-emerald-500/10'
                              }`}>
                                {turn.role === 'user' && turn.audioUrl && (
                                  <audio controls src={turn.audioUrl} className="w-full h-12 accent-emerald-500 rounded-lg" />
                                )}
                                {turn.role === 'ai' && (
                                  <div className="flex items-start gap-3">
                                    <motion.div
                                      animate={{ scale: [1, 1.2, 1] }}
                                      transition={{ duration: 0.5, repeat: Infinity }}
                                    >
                                      <Volume2 className="w-5 h-5 text-indigo-400 mt-0.5" />
                                    </motion.div>
                                    <p className="text-white font-mono leading-relaxed">{turn.text}</p>
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>

                      {/* Cross Question Indicator */}
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-xs text-zinc-500 font-mono uppercase tracking-wider">Cross-examination Progress</span>
                        <div className="flex gap-2">
                          {[...Array(CONFIG.MAX_CROSS_QUESTIONS)].map((_, i) => (
                            <motion.div
                              key={i}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: i * 0.1 }}
                              className={`w-4 h-4 rounded-full ${
                                i < crossQuestionCount
                                  ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/50'
                                  : 'bg-zinc-700'
                              }`}
                            />
                          ))}
                        </div>
                        {!isSatisfied && crossQuestionCount < CONFIG.MAX_CROSS_QUESTIONS && (
                          <motion.span
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 1, repeat: Infinity }}
                            className="text-xs text-zinc-500 font-mono"
                          >
                            Cross-question {crossQuestionCount + 1} of {CONFIG.MAX_CROSS_QUESTIONS}
                          </motion.span>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {phase === 'complete' && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-12 space-y-6"
                    >
                      <motion.div
                        animate={{
                          rotate: [0, 10, -10, 0],
                          scale: [1, 1.1, 1]
                        }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-2xl shadow-amber-500/50">
                          <Crown className="w-12 h-12 text-white" />
                        </div>
                      </motion.div>
                      <div>
                        <motion.h3
                          className="text-3xl md:text-4xl font-bold text-white mb-2 font-mono"
                          animate={{
                            textShadow: [
                              '0 0 20px rgba(99, 102, 241, 0.5)',
                              '0 0 40px rgba(99, 102, 241, 0.8)',
                              '0 0 20px rgba(99, 102, 241, 0.5)'
                            ]
                          }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          Interview Complete!
                        </motion.h3>
                        <p className="text-zinc-400 font-mono">Great job! Your responses have been recorded.</p>
                      </div>
                      <div className="flex justify-center gap-4 flex-wrap">
                        <motion.div
                          className="px-6 py-4 rounded-xl bg-zinc-800/50 border border-white/10 text-center"
                          whileHover={{ scale: 1.05, y: -2 }}
                        >
                          <div className="text-3xl font-bold text-emerald-400 font-mono">{questions.length}</div>
                          <div className="text-xs text-zinc-500 font-mono">Questions Answered</div>
                        </motion.div>
                        <motion.div
                          className="px-6 py-4 rounded-xl bg-zinc-800/50 border border-white/10 text-center"
                          whileHover={{ scale: 1.05, y: -2 }}
                        >
                          <div className="text-3xl font-bold text-indigo-400 font-mono">{conversation.filter(t => t.role === 'user').length}</div>
                          <div className="text-xs text-zinc-500 font-mono">Voice Responses</div>
                        </motion.div>
                        <motion.div
                          className="px-6 py-4 rounded-xl bg-zinc-800/50 border border-white/10 text-center"
                          whileHover={{ scale: 1.05, y: -2 }}
                        >
                          <div className="text-3xl font-bold text-amber-400 font-mono">{totalScore}</div>
                          <div className="text-xs text-zinc-500 font-mono">Satisfaction Score</div>
                        </motion.div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tips Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6 p-5 rounded-xl bg-zinc-900/40 backdrop-blur border border-white/10"
        >
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span className="text-sm font-bold text-zinc-300 font-mono uppercase tracking-wider">Interview Tips</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: CheckCircle2, text: "Speak clearly and provide specific examples", color: 'text-emerald-400' },
              { icon: MessageCircle, text: "The AI will cross-examine if more detail is needed", color: 'text-amber-400' },
              { icon: Zap, text: "Recording auto-stops after silence is detected", color: 'text-indigo-400' }
            ].map((tip, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="flex items-start gap-3"
              >
                <tip.icon className={`w-5 h-5 ${tip.color} mt-0.5`} />
                <span className="text-sm text-zinc-400 font-mono">{tip.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Custom Scrollbar Styles */}
        <style>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #3f3f46;
            border-radius: 3px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #52525b;
          }
        `}</style>
      </div>
    </div>
  );
}
