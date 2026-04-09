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
  _id: string;

  // 📝 Basic Info
  title: string;
  slug: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'coding' | 'conceptual' | 'behavioral';

  // 📖 Problem
  description: string;

  // 📥📤 I/O
  inputFormat: string;
  outputFormat: string;

  // ⚙️ Constraints
  constraints: string[];

  // 🧪 Examples
  examples: Example[];

  // 🔍 Test Cases
  testCases: TestCase[];

  // 💻 Starter Code (ALL languages required)
  starterCode: StarterCodeMap ;

  // 🧠 Function Signature
  functionSignature: {
    name: string;
    returnType: string;
    params: { name: string; type: string }[];
  };

  // 👤 User
  userAnswer?: string;
  feedback?: string;
  score?: number | null;
  answeredAt?: string | null;
}

export interface Example {
  input: string;
  output: string;
  explanation?: string;
}

export interface StarterCodeMap {
  cpp: string;
  java: string;
  python: string;
  javascript: string;
  typescript: string;
}



export interface TestCase {
  input: string;
  output: string;
  isHidden?: boolean; // for evaluation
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