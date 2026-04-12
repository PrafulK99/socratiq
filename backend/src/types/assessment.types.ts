export interface McqQuestion {
  id: string;
  domain: "dsa" | "aptitude";
  topic: string;
  type: "mcq";
  question: string;
  options: string[];
  correctAnswer: string;
  correctIndex: number;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
  tags: string[];
}

export interface CodingQuestion {
  id: string;
  topic: string;
  title: string;
  statement: string;
  language: string;
  starterCode: string;
  expectedMethod: string;
  requiredKeywords: string[];
  samples: Array<{ input: string; output: string }>;
  testCases: Array<{ input: string; expected: string }>;
}

export interface AssessmentTestPoolItem {
  topic: string;
  count: number;
}

export interface AssessmentTest {
  id: string;
  title: string;
  domain: "DSA" | "Aptitude" | "Mixed";
  type: "topic" | "cumulative";
  topic: string;
  mcqFile: string;
  codingQuestionId?: string;
  totalMarks: number;
  mcqMarks: number;
  codingMarks?: number;
  durationMinutes: number;
  pool?: AssessmentTestPoolItem[];
}

/**
 * Practice Coach Types
 */

export type AssessmentMode = "learning" | "practice";

export interface HintRequest {
  problemId: string;
  currentCode?: string;
  hintLevel: number;
  language?: string;
}

export interface HintResponse {
  hint: string;
  hintLevel: number;
  guidance: string;
  nextQuestion?: string;
}
