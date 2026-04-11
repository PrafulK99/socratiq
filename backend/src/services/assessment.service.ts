import { supabase } from "../lib/supabase";
import { loadTests, getTestById, loadMcqFile, getCodingQuestionById } from "./assessmentData.service";
import { evaluateCode } from "./codeEvaluation.service";
import type { AssessmentTest } from "../types/assessment.types";

export function listAssessmentTests(): AssessmentTest[] {
  return loadTests();
}

export function getAssessmentTestDetail(testId: string) {
  const test = getTestById(testId);
  if (!test) return null;
  const mcq = loadMcqFile(test.mcqFile);
  const coding = test.codingQuestionId ? getCodingQuestionById(test.codingQuestionId) : null;
  return {
    ...test,
    mcq,
    coding,
  };
}

export function gradeMcq(testId: string, answers: Record<string, number>) {
  const test = getTestById(testId);
  if (!test) return null;
  const mcq = loadMcqFile(test.mcqFile);

  let score = 0;
  const results = mcq.map((q) => {
    const chosen = answers[q.id];
    const correct = chosen === q.correctIndex;
    if (correct) score += 1;
    return {
      id: q.id,
      correct,
      chosen,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    };
  });

  return {
    score,
    maxScore: mcq.length,
    results,
    percentage: mcq.length > 0 ? Math.round((score / mcq.length) * 100) : 0,
  };
}

export async function submitMcqAttempt(params: {
  userId: string;
  testId: string;
  answers: Record<string, number>;
}) {
  const graded = gradeMcq(params.testId, params.answers);
  if (!graded) return null;

  const test = getTestById(params.testId);
  const { error } = await supabase.from("assessment_attempts").insert({
    user_id: params.userId,
    topic: test?.title || params.testId,
    mode: test?.domain?.toLowerCase() || "assessment",
    score: graded.score,
    max_score: graded.maxScore,
  });

  if (error) {
    throw new Error(`Failed to store assessment attempt: ${error.message}`);
  }

  return graded;
}

export function submitCodeAttempt(params: { testId: string; questionId: string; language: string; code: string }) {
  const question = getCodingQuestionById(params.questionId);
  if (!question) return null;
  return evaluateCode(question, params.language, params.code);
}
