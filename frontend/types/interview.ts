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
  id: string;
  type: "conceptual" | "coding" | "behavioral";
  text: string;
  language?: string;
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