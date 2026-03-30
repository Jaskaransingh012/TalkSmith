'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';

// Types (import from your types file)
export type InterviewStatus = 'idle' | 'listening' | 'analyzing' | 'evaluating' | 'thinking';

export interface FeedbackMetrics {
  clarity: number;
  confidence: number;
  structure: number;
}

export interface Question {
  id: string;
  type: 'conceptual' | 'coding' | 'behavioral';
  questionText: string;
  language?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  userAnswer?: string;
  feedback?: string;
  score?: number;
  starterCode?: string;
}

export interface InterviewState {
  currentQuestion: Question | null;
  status: InterviewStatus;
  isSpeaking: boolean;
  feedbackEnabled: boolean;
  metrics: FeedbackMetrics;
  progress: number;
  totalQuestions: number;
}

export interface Interview {
  id: string;
  createdAt: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questions: Question[];
  overallScore: number;
  overallFeedback: string;
  status: 'scheduled' | 'in-progress' | 'completed';
  title: string;
  scheduledAt: string;
  completedAt: string;
}

// Components
const Loader = () => (
  <div className="flex flex-col items-center justify-center py-20">
    <div className="relative w-12 h-12">
      <div className="absolute inset-0 border-2 border-black rounded-full animate-spin border-t-transparent" />
      <div className="absolute inset-2 border-2 border-black rounded-full animate-spin border-b-transparent animation-delay-150" />
    </div>
    <p className="mt-4 font-mono text-sm animate-pulse">Fetching session data...</p>
  </div>
);

const ErrorState = ({ onRetry }: { onRetry: () => void }) => (
  <div className="bg-gray-50 border-2 border-black p-8 text-center rounded-sm shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
    <h3 className="text-xl font-bold mb-2 font-mono">Connection Error</h3>
    <p className="font-mono text-sm mb-4 text-gray-600">
      Could not connect to localhost:8080. Is the server running?
    </p>
    <button 
      onClick={onRetry}
      className="underline font-bold hover:text-gray-600 font-mono text-sm"
    >
      Try Again
    </button>
  </div>
);

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <div className="w-24 h-24 border-2 border-dashed border-gray-400 rounded-full flex items-center justify-center mb-4">
      <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    </div>
    <h3 className="text-2xl font-bold mb-2">No Interviews Found</h3>
    <p className="font-mono text-gray-600 max-w-md text-sm">
      Your canvas is blank. Start a new session to generate data.
    </p>
  </div>
);

const InterviewCard = ({ interview, onClick }: { interview: Interview; onClick: () => void }) => {
  const statusStyles = {
    scheduled: 'bg-yellow-100 text-yellow-900 border-yellow-900',
    'in-progress': 'bg-blue-100 text-blue-900 border-blue-900',
    completed: 'bg-green-100 text-green-900 border-green-900'
  };

  const date = new Date(interview.createdAt).toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  });

  const scoreDisplay = interview.overallScore !== null && interview.overallScore !== undefined
    ? <div className="text-3xl font-bold font-mono">{interview.overallScore}<span className="text-sm text-gray-400">/100</span></div>
    : <div className="text-sm font-mono text-gray-400 italic">Pending Eval</div>;

  return (
    <article 
      onClick={onClick}
      className="group cursor-pointer bg-white border-2 border-black p-6 flex flex-col justify-between h-full 
                 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-all duration-200
                 rounded-sm"
      style={{ borderRadius: '2px 255px 3px 25px / 255px 5px 225px 5px' }}
    >
      <div>
        <div className="flex justify-between items-start mb-4">
          <span className={`px-2 py-1 text-xs font-bold uppercase border rounded-sm font-mono ${statusStyles[interview.status]}`}>
            {interview.status}
          </span>
          <span className="font-mono text-xs text-gray-500">{date}</span>
        </div>
        
        <h2 className="text-xl font-bold mb-2 leading-tight group-hover:underline decoration-2 underline-offset-4">
          {interview.title || 'Untitled Session'}
        </h2>
        
        <div className="flex items-center gap-2 mb-4 text-sm text-gray-600 font-mono">
          <span className="font-bold border-b border-gray-300">DIFF:</span> {interview.difficulty || 'N/A'}
          <span className="mx-1">|</span>
          <span className="font-bold border-b border-gray-300">Q:</span> {interview.questions?.length || 0}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t-2 border-dashed border-gray-200 flex justify-between items-end">
        <div>
          <span className="text-xs uppercase text-gray-400 font-mono block mb-1">Score</span>
          {scoreDisplay}
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </div>
      </div>
    </article>
  );
};

const Modal = ({ interview, onClose }: { interview: Interview | null; onClose: () => void }) => {
  if (!interview) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div 
        className="bg-[#fdfbf7] w-full max-w-2xl max-h-[90vh] overflow-y-auto border-2 border-black relative p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
        style={{ borderRadius: '2px 255px 3px 25px / 255px 5px 225px 5px' }}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-2xl hover:rotate-90 transition-transform w-8 h-8 flex items-center justify-center border-2 border-black rounded-full hover:bg-black hover:text-white"
        >
          ×
        </button>
        
        <div className="flex justify-between items-start mb-6 border-b-2 border-black pb-4">
          <div>
            <h2 className="text-3xl font-bold mb-1">{interview.title}</h2>
            <div className="flex gap-3 font-mono text-sm">
              <span>ID: {interview.id.substring(0, 8)}...</span>
              <span>•</span>
              <span>{new Date(interview.createdAt).toLocaleString()}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold font-mono">{interview.overallScore !== null ? interview.overallScore : '--'}</div>
            <div className="text-xs uppercase font-bold text-gray-500">Overall Score</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="p-3 border-2 border-black bg-white rounded-sm">
            <span className="block text-xs uppercase text-gray-400 font-mono">Status</span>
            <span className="font-bold capitalize">{interview.status}</span>
          </div>
          <div className="p-3 border-2 border-black bg-white rounded-sm">
            <span className="block text-xs uppercase text-gray-400 font-mono">Difficulty</span>
            <span className="font-bold capitalize">{interview.difficulty}</span>
          </div>
          <div className="p-3 border-2 border-black bg-white rounded-sm">
            <span className="block text-xs uppercase text-gray-400 font-mono">Questions</span>
            <span className="font-bold">{interview.questions?.length || 0}</span>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Breakdown
          </h3>
          {interview.questions?.length ? (
            interview.questions.map((q, index) => (
              <div key={q.id} className="mb-6 border-l-2 border-black pl-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-black text-white text-xs font-bold px-1.5 py-0.5 rounded-sm">Q{index + 1}</span>
                  <span className="text-xs font-mono uppercase text-gray-500 border border-gray-300 px-1">{q.type}</span>
                  {q.score !== undefined && <span className="text-xs font-bold ml-auto">Score: {q.score}</span>}
                </div>
                <p className="font-medium mb-2">{q.questionText}</p>
                {q.feedback && (
                  <div className="bg-gray-50 p-3 text-sm font-mono text-gray-700 italic border border-gray-200">
                    &ldquo;{q.feedback}&rdquo;
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-gray-500 font-mono">No question data recorded.</p>
          )}
        </div>

        {interview.overallFeedback && (
          <div className="bg-yellow-50 p-4 border-2 border-black rounded-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <h4 className="font-bold mb-2">Overall Feedback</h4>
            <p className="font-mono text-sm leading-relaxed">{interview.overallFeedback}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default function DashboardPage() {
  const { getToken } = useAuth();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);

  const fetchInterviews = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = await getToken();
      
      if (!token) {
        throw new Error('No authentication token available');
      }

      const response = await fetch('http://localhost:8080/api/interview/get-interviews', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();
      console.log(data)
      setInterviews(data.interviews);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, [getToken]);

  return (
    <div className="min-h-screen bg-[#fdfbf7] text-black p-4 md:p-8 font-sans">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-12 flex flex-col md:flex-row justify-between items-start md:items-center border-b-2 border-black pb-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-2">
            Interview<span className="font-mono text-gray-500">.log</span>
          </h1>
          <p className="font-mono text-sm text-gray-600">Session history & performance metrics</p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-4">
          <div className="border-2 border-black px-4 py-2 bg-white rounded-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <span className="font-mono text-xs uppercase tracking-widest text-gray-500 block">Total Sessions</span>
            <span className="text-2xl font-bold">{interviews.length}</span>
          </div>
          <button 
            onClick={fetchInterviews}
            disabled={loading}
            className="border-2 border-black px-6 py-3 bg-black text-white font-mono hover:bg-gray-800 transition-colors active:translate-y-1 disabled:opacity-50 rounded-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]"
          >
            {loading ? 'Loading...' : 'Refresh Data'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto">
        {loading && <Loader />}
        
        {!loading && error && <ErrorState onRetry={fetchInterviews} />}
        
        {!loading && !error && interviews.length === 0 && <EmptyState />}
        
        {!loading && !error && interviews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {interviews.map((interview) => (
              <InterviewCard 
                key={interview.id} 
                interview={interview} 
                onClick={() => setSelectedInterview(interview)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      {selectedInterview && (
        <Modal 
          interview={selectedInterview} 
          onClose={() => setSelectedInterview(null)} 
        />
      )}
    </div>
  );
}