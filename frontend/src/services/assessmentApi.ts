import { apiFetch } from '../lib/api';

export interface AssessmentTestMeta {
  id: string;
  title: string;
  domain: 'DSA' | 'Aptitude' | 'Mixed';
  type: 'topic' | 'cumulative';
  topic: string;
  totalMarks: number;
  mcqMarks: number;
  codingMarks?: number;
  durationMinutes: number;
  mcqFile: string;
  codingQuestionId?: string;
}

export interface McqQuestion {
  id: string;
  question: string;
  options: string[];
  explanation: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  tags?: string[];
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
}

export interface AssessmentTestDetail extends AssessmentTestMeta {
  mcq: McqQuestion[];
  coding?: CodingQuestion | null;
  attempt?: { attempts: number; remaining: number; max: number };
}

export interface McqSubmitResult {
  score: number;
  maxScore: number;
  percentage: number;
  results: Array<{ id: string; correct: boolean; chosen: number; correctIndex: number; explanation: string }>;
}

export interface CodeSubmitResult {
  passed: number;
  total: number;
  score: number;
  feedback: string;
  testCases: Array<{ input: string; expected: string; passed: boolean; reason: string }>;
}

export async function fetchAssessmentTests() {
  return apiFetch<{ tests: AssessmentTestMeta[] }>('/assessment/tests');
}

export async function fetchAssessmentTestDetail(testId: string, sessionId?: string) {
  const qs = sessionId ? `?sessionId=${encodeURIComponent(sessionId)}` : '';
  return apiFetch<AssessmentTestDetail>(`/assessment/tests/${testId}${qs}`);
}

export async function submitMcq(testId: string, answers: Record<string, number>) {
  return apiFetch<McqSubmitResult>('/assessment/submit-mcq', {
    method: 'POST',
    body: JSON.stringify({ testId, answers }),
  });
}

export async function submitCode(testId: string, questionId: string, language: string, code: string) {
  return apiFetch<CodeSubmitResult>('/assessment/submit-code', {
    method: 'POST',
    body: JSON.stringify({ testId, questionId, language, code }),
  });
}
