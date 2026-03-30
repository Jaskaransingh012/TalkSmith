export type InterviewStatus =
  | "idle"
  | "listening"
  | "analyzing"
  | "evaluating"
  | "thinking";

export interface FeedbackMetrics {
  clarity: number;
  confidence: number;
  structure: number;
}

export interface Question {
  questionId: string | null;
  questionText: string;
  type: 'coding' | 'conceptual' | 'behavioral';
  difficulty: 'easy' | 'medium' | 'hard';
  userAnswer: string;
  feedback: string;
  score: number | null;
  answeredAt: string | null;
  _id: string;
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
  _id: string;
  user: string;
  title: string;
  difficulty: string;
  status: string;
  questions: Question[];
  overallFeedback: string;
  currentQuestionIndex: number;
  overallScore: number | null;
  createdAt: string;
  __v: number;
}