export interface McqQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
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
}
