// src/types/course.ts
export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  language: 'python' | 'cpp' | 'java';
  languageId: number; // Judge0 language ID
  difficulty: 'recruit' | 'soldier' | 'veteran' | 'elite' | 'legend';
  thumbnail: string;
  totalModules: number;
  duration: string; // e.g., "12 hours"
  studentsEnrolled: number;
  rating: number;
  tags: string[];
  modules: Module[];
}

export interface Module {
  id: string;
  title: string;
  description: string;
  type: 'lesson' | 'coding' | 'quiz';
  duration: string;
  completed: boolean;
  locked: boolean;
  content?: string;
  codingChallenge?: CodingChallenge;
}

export interface CodingChallenge {
  id: string;
  title: string;
  problem: string;
  starterCode: string;
  testCases: TestCase[];
  hints: string[];
  constraints?: string[];
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  description?: string;
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  compile_output: string | null;
  status: {
    id: number;
    description: string;
  };
  time: string;
  memory: number;
}