import { supabase } from "../lib/supabase";
import { loadTests, getTestById, loadMcqFile, getCodingQuestionById } from "./assessmentData.service";
import { evaluateCode } from "./codeEvaluation.service";
import type { AssessmentTest, McqQuestion, AssessmentTestPoolItem } from "../types/assessment.types";
import { shuffle } from "../utils/shuffle";

type McqQuestionFull = McqQuestion & {
  domain: "dsa" | "aptitude";
  topic: string;
  type: "mcq";
  difficulty: "easy" | "medium" | "hard";
  tags: string[];
};

type AssessmentTestWithPool = AssessmentTest & { pool?: AssessmentTestPoolItem[] };

interface AttemptCacheItem {
  questions: Array<McqQuestionFull & { shuffledOptions: string[]; shuffledCorrectIndex: number }>;
  createdAt: number;
}

const attemptCache = new Map<string, AttemptCacheItem>();
const ATTEMPT_TTL_MS = 30 * 60 * 1000;

function cacheKey(userId: string, testId: string) {
  return `${userId}:${testId}`;
}

function cleanupCache() {
  const now = Date.now();
  for (const [key, value] of attemptCache.entries()) {
    if (now - value.createdAt > ATTEMPT_TTL_MS) {
      attemptCache.delete(key);
    }
  }
}

function seedFrom(userId: string, testId: string, seed?: number) {
  const base = seed ?? Date.now();
  let hash = 0;
  const str = `${userId}:${testId}:${base}`;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function shuffleOptions(question: McqQuestionFull, seed: number) {
  const options = question.options.map((opt, idx) => ({ opt, idx }));
  const shuffled = shuffle(options, seed);
  const newOptions = shuffled.map((o) => o.opt);
  const correctIdx = shuffled.findIndex((o) => o.idx === question.correctIndex);
  return { options: newOptions, correctIndex: correctIdx };
}

function balancedPick(pool: McqQuestionFull[], count: number, seed: number) {
  const easy = pool.filter((q) => q.difficulty === "easy");
  const medium = pool.filter((q) => q.difficulty === "medium");
  const hard = pool.filter((q) => q.difficulty === "hard");

  const easyCount = Math.min(Math.round(count * 0.4), easy.length);
  const mediumCount = Math.min(Math.round(count * 0.4), medium.length);
  const hardCount = Math.min(count - easyCount - mediumCount, hard.length);

  const picked = [
    ...shuffle(easy, seed + 1).slice(0, easyCount),
    ...shuffle(medium, seed + 2).slice(0, mediumCount),
    ...shuffle(hard, seed + 3).slice(0, hardCount),
  ];

  if (picked.length < count) {
    const remaining = pool.filter((q) => !picked.includes(q));
    picked.push(...shuffle(remaining, seed + 4).slice(0, count - picked.length));
  }

  return shuffle(picked, seed + 5).slice(0, count);
}

function getPoolByTopic(topic: string) {
  const topicKey = topic.toLowerCase();
  if (topicKey.includes("binary")) return loadMcqFile("binarySearch.mcq.json") as McqQuestionFull[];
  if (topicKey.includes("merge")) return loadMcqFile("mergeSort.mcq.json") as McqQuestionFull[];
  if (topicKey.includes("percent")) return loadMcqFile("percentages.mcq.json") as McqQuestionFull[];
  if (topicKey.includes("time")) return loadMcqFile("timeAndWork.mcq.json") as McqQuestionFull[];
  return [] as McqQuestionFull[];
}

export function listAssessmentTests(): AssessmentTest[] {
  return loadTests();
}

export function getAssessmentTestDetail(testId: string, userId?: string, attemptSeed?: number) {
  const test = getTestById(testId) as AssessmentTestWithPool | null;
  if (!test) return null;

  cleanupCache();

  const seed = seedFrom(userId || "guest", testId, attemptSeed);

  let questions: McqQuestionFull[] = [];
  if (test.type === "topic") {
    const pool = getPoolByTopic(test.topic);
    questions = balancedPick(pool, 10, seed);
  } else if (test.pool && test.pool.length > 0) {
    const parts: McqQuestionFull[] = [];
    test.pool.forEach((p, idx) => {
      const pool = getPoolByTopic(p.topic);
      const picked = balancedPick(pool, p.count, seed + idx * 11);
      parts.push(...picked);
    });
    questions = shuffle(parts, seed + 7);
  } else {
    const pool = loadMcqFile(test.mcqFile) as McqQuestionFull[];
    questions = balancedPick(pool, 10, seed);
  }

  const shuffledQuestions = questions.map((q, idx) => {
    const shuffled = shuffleOptions(q, seed + idx * 13);
    return {
      ...q,
      shuffledOptions: shuffled.options,
      shuffledCorrectIndex: shuffled.correctIndex,
    };
  });

  if (userId) {
    attemptCache.set(cacheKey(userId, testId), { questions: shuffledQuestions, createdAt: Date.now() });
  }

  const mcq = shuffledQuestions.map((q) => ({
    id: q.id,
    question: q.question,
    options: q.shuffledOptions,
    explanation: q.explanation,
    difficulty: q.difficulty,
    tags: q.tags,
    domain: q.domain,
    topic: q.topic,
    type: q.type,
  }));

  const coding = test.codingQuestionId ? getCodingQuestionById(test.codingQuestionId) : null;
  return {
    ...test,
    mcq,
    coding,
  };
}

export function gradeMcq(testId: string, answers: Record<string, number>, userId?: string) {
  const test = getTestById(testId);
  if (!test) return null;

  const cached = userId ? attemptCache.get(cacheKey(userId, testId)) : null;
  const questionSet = cached?.questions || [];

  let score = 0;
  const results = questionSet.map((q) => {
    const chosen = answers[q.id];
    const correct = chosen === q.shuffledCorrectIndex;
    if (correct) score += 1;
    return {
      id: q.id,
      correct,
      chosen,
      correctIndex: q.shuffledCorrectIndex,
      explanation: q.explanation,
    };
  });

  if (questionSet.length === 0) {
    const fallbackPool = loadMcqFile(test.mcqFile) as McqQuestionFull[];
    const fallback = fallbackPool.map((q) => {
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
      maxScore: fallbackPool.length,
      results: fallback,
      percentage: fallbackPool.length > 0 ? Math.round((score / fallbackPool.length) * 100) : 0,
    };
  }

  return {
    score,
    maxScore: questionSet.length,
    results,
    percentage: questionSet.length > 0 ? Math.round((score / questionSet.length) * 100) : 0,
  };
}

export async function submitMcqAttempt(params: {
  userId: string;
  testId: string;
  answers: Record<string, number>;
}) {
  const graded = gradeMcq(params.testId, params.answers, params.userId);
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
