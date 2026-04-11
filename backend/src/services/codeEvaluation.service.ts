import type { CodingQuestion } from "../types/assessment.types";

export interface CodeEvaluationResult {
  passed: number;
  total: number;
  score: number;
  feedback: string;
  testCases: Array<{ input: string; expected: string; passed: boolean; reason: string }>;
}

function hasRequiredKeywords(code: string, keywords: string[]): boolean {
  return keywords.every((k) => code.toLowerCase().includes(k.toLowerCase()));
}

export function evaluateCode(question: CodingQuestion, language: string, code: string): CodeEvaluationResult {
  const methodOk = code.includes(question.expectedMethod);
  const keywordsOk = hasRequiredKeywords(code, question.requiredKeywords || []);

  const testCases = question.testCases.map((tc) => ({
    input: tc.input,
    expected: tc.expected,
    passed: methodOk && keywordsOk,
    reason: methodOk && keywordsOk ? "Pattern match ok" : "Missing required method/keywords",
  }));

  const passed = testCases.filter((t) => t.passed).length;
  const total = testCases.length;
  const score = total > 0 ? Math.round((passed / total) * 100) : 0;

  let feedback = "Good attempt. Review edge cases and confirm logic.";
  if (!methodOk) feedback = `Expected method name '${question.expectedMethod}' not found.`;
  else if (!keywordsOk) feedback = "Solution is missing some key logic keywords (e.g., loops or mid calculation).";

  return { passed, total, score, feedback, testCases };
}
