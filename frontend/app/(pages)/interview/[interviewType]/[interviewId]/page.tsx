'use client';

import Avatar from '@/components/Ai_Avatar';
import React, { useState, useEffect, useRef } from 'react';
import QuestionList from './(components)/QuestionList';
import { Interview, Question } from '@/types/interview';
import QuestionCard from './(components)/QuestionCard';
import { motion } from 'framer-motion';
import { mockInterviewData } from '@/lib/question-data';
import { 
  Sword, 
  Shield, 
  Flame, 
  Zap, 
  Target, 
  Trophy,
  Clock,
  Mic,
  Terminal
} from 'lucide-react';
import AiAvatar from './(components)/AiAvatar';
import CameraFeed from './(components)/CameraFeed';

// ============================================================================
// Particle Background Component
// ============================================================================
const ParticleBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
    }> = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1,
        alpha: Math.random() * 0.5 + 0.1
      });
    }

    let animationId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${p.alpha})`;
        ctx.fill();

        particles.slice(i + 1).forEach(p2 => {
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${0.1 * (1 - dist / 150)})`;
            ctx.stroke();
          }
        });
      });
      
      animationId = requestAnimationFrame(animate);
    };
    
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 pointer-events-none opacity-30"
      style={{ zIndex: 0 }}
    />
  );
};

// ============================================================================
// Mock Interview Data
// ============================================================================
// ============================================================================
// Complete Mock Interview Data - Algorithms Warfare
// ============================================================================

// Helper: difficulty badge color mapping
const difficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'easy': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    case 'medium': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    case 'hard': return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
    default: return 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30';
  }
};

// ============================================================================
// COnfigurations 
// ============================================================================

const CONFIG = {
  PREP_TIME: 30,
  SILENCE_NUDGE_MS: 8000,
  SILENCE_STOP_MS: 5000,
  SILENCE_THRESHOLD: 12,
  MAX_CROSS_QUESTIONS: 4,
  MIN_ANSWER_DURATION: 3000,
  AI_RESPONSE_DELAY: 2000
};

interface InterviewTurn {
  role: 'ai' | 'user';
  text?: string;
  audioUrl?: string;
  timestamp: number;
}

type InterviewPhase = 'intro' | 'prep' | 'question' | 'recording' | 'evaluating' | 'feedback' | 'complete';

type questionType = 'behaviroal' | 'coding' | 'conceptual';

// ============================================================================
// Main Interview Battle Page Component
// ============================================================================
export default function InterviewBattlePage() {

  const [questionType, setQuestionType] = useState<questionType>('coding');


  const [questions, setQuestions] = useState<Question[]>(() => 
    mockInterviewData.questions.map(q => ({ ...q, userAnswer: '' }))
  );

  const [phase, setPhase] = useState<InterviewPhase>('prep');

  const [prepTime, setPrepTime] = useState(CONFIG.PREP_TIME);

  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const [isRecording, setIsRecording] = useState<boolean>(false);

  const [codeLanguage, setCodeLanguage] = useState<string>('javascript');

  const [showMockFeedback, setShowMockFeedback] = useState<boolean>(false);

  const [aiThinking, setAiThinking] = useState<boolean>(false);

  const [speaking, setSpeaking] = useState<boolean>(false);

  const [listening, setListening] = useState<boolean>(false);

  const [aimessage, setAimessage] = useState<string>("Hello my name is ai interviewer");

  const [conversation, setConversation] = useState<InterviewTurn[]>([]);

  const [crossQuestionCount, setCrossQuestionCount] = useState<number>(0);

  const [recordingStartTime, setRecordingStartTime] = useState<number>(0);

  const [isSatisfied, setIsSatisfied] = useState(false);

  const [showNudge, setShowNudge] = useState(false);

  const [audioLevel, setAudioLevel] = useState(0);

  const currentQuestion = questions[currentIndex];
  const isCoding = currentQuestion.type === 'coding';
  const totalQuestions = questions.length;
  const answeredCount = questions.filter(q => q.userAnswer && q.userAnswer.trim().length > 0).length;

  const updateAnswer = (newAnswer: string) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentIndex].userAnswer = newAnswer;
    setQuestions(updatedQuestions);
  };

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

  const handleSubmitAnswer = () => {
    setAiThinking(true);
    setTimeout(() => {
      setAiThinking(false);
      setShowMockFeedback(true);
    }, 1500);
  };

  const progressPercentage = (answeredCount / totalQuestions) * 100;

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 relative overflow-hidden selection:bg-indigo-500/30">
      <ParticleBackground />
      
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-violet-900/20 blur-[120px]" />
      </div>

      {/* Grid Pattern */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-size-[24px_24px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6 md:py-8 lg:py-10">
        {/* Battle Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Sword className="w-6 h-6 text-indigo-400" />
                <h1 className="text-3xl md:text-4xl font-bold bg-linear-to-r from-white to-zinc-400 bg-clip-text text-transparent font-mono">
                  {mockInterviewData.title}
                </h1>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${difficultyColor(mockInterviewData.difficulty)} font-mono uppercase`}>
                {mockInterviewData.difficulty}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-mono flex items-center gap-1">
                <Flame className="w-3 h-3" />
                ACTIVE
              </span>
            </div>
            <p className="text-zinc-500 mt-2 text-sm font-mono">
              {totalQuestions} objectives • {answeredCount} conquered • {totalQuestions - answeredCount} remaining
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-zinc-900/50 rounded-full px-4 py-2 backdrop-blur-sm border border-white/10 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span className="text-sm text-zinc-300 font-mono">Combat Score: </span>
              <span className="font-bold text-amber-400 font-mono">
                {mockInterviewData.overallScore !== null ? mockInterviewData.overallScore : '—'}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Battle Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-zinc-500 mb-1 font-mono uppercase tracking-wider">
            <span className="flex items-center gap-1">
              <Target className="w-3 h-3" />
              Battle Progress
            </span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden border border-zinc-700">
            <motion.div 
              className="h-full bg-linear-to-r from-indigo-500 via-purple-500 to-rose-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Two Column Battle Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT COLUMN - Battle Command */}
          <div className="lg:col-span-1 space-y-6">
            {/* AI Warlord Avatar Card */}
            <AiAvatar isSpeaking={speaking} 
              isListening={listening} 
              currentMessage={aimessage} 
              showMessage={false}
              status='speaking'
            />

            {/* Warrior Video Feed */}
            {/* <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl bg-zinc-900/40 backdrop-blur-md border border-white/10 overflow-hidden shadow-xl"
            >
              <div className="bg-zinc-900/60 px-4 py-2 border-b border-white/10 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                <span className="text-sm font-medium text-zinc-300 font-mono flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  Your Battle Feed
                </span>
              </div>
              <div className="relative aspect-video bg-gradient-to-br from-zinc-900 to-zinc-800 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto rounded-full bg-zinc-800/70 flex items-center justify-center mb-3 border border-zinc-700">
                    <svg className="w-8 h-8 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <p className="text-zinc-500 text-sm font-mono">Camera feed active</p>
                  <p className="text-xs text-zinc-600 mt-1 font-mono">You're being observed</p>
                </div>
              </div>
            </motion.div> */}

            <CameraFeed/>

            {/* Question List */}
            <QuestionList interview={mockInterviewData} />
          </div>

          {/* RIGHT COLUMN - Combat Zone */}
          <QuestionCard 
            currentQuesiton={currentQuestion}
            questionNo={currentIndex}
            interviewPhase={phase}
            questionType={questionType}
            prepTime={prepTime}
            isListening={listening}
            isRecording={isRecording}
            isSpeaking={speaking}
          />
          

        </div>
      </div>
    </div>
  );
}