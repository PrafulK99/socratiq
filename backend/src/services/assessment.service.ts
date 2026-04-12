import { supabaseAdmin } from "../lib/supabase";
import { loadTests, getTestById, loadMcqFile, getCodingQuestionById } from "./assessmentData.service";
import { evaluateCode } from "./codeEvaluation.service";
import type { AssessmentTest, McqQuestion, AssessmentTestPoolItem } from "../types/assessment.types";
import { shuffle } from "../utils/shuffle";
import { recordLocalAssessmentMetrics } from "./localMetrics.service";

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
const ATTEMPT_LIMIT = 3;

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

function hashStringSeed(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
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

function pickWithExclusions(pool: McqQuestionFull[], count: number, seed: number, excludeIds?: Set<string>) {
  if (!excludeIds || excludeIds.size === 0) return balancedPick(pool, count, seed);
  const filtered = pool.filter((q) => !excludeIds.has(q.id));
  const picked = balancedPick(filtered, count, seed);
  if (picked.length >= count) return picked;
  const remaining = pool.filter((q) => !picked.includes(q));
  picked.push(...shuffle(remaining, seed + 9).slice(0, count - picked.length));
  return shuffle(picked, seed + 10).slice(0, count);
}

function getPoolByTopic(topic: string) {
  const topicKey = topic.toLowerCase();
  if (topicKey.includes("binary")) return loadMcqFile("binarySearch.mcq.json") as McqQuestionFull[];
  if (topicKey.includes("merge")) return loadMcqFile("mergeSort.mcq.json") as McqQuestionFull[];
  if (topicKey.includes("two") || topicKey.includes("pointer")) return loadMcqFile("twoPointers.mcq.json") as McqQuestionFull[];
  if (topicKey.includes("sliding") || topicKey.includes("window")) return loadMcqFile("slidingWindow.mcq.json") as McqQuestionFull[];
  if (topicKey.includes("dynamic") || topicKey.includes("dp")) return loadMcqFile("dynamicProgramming.mcq.json") as McqQuestionFull[];
  if (topicKey.includes("percent")) return loadMcqFile("percentages.mcq.json") as McqQuestionFull[];
  if (topicKey.includes("time")) return loadMcqFile("timeAndWork.mcq.json") as McqQuestionFull[];
  if (topicKey.includes("profit") || topicKey.includes("loss")) return loadMcqFile("profitLoss.mcq.json") as McqQuestionFull[];
  return [] as McqQuestionFull[];
}


async function countAttemptSets(userId: string, testId: string) {
  const { count, error } = await supabaseAdmin
    .from("assessment_attempt_sets")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("test_id", testId);

  if (error) return null;
  return count || 0;
}

async function getLastAttemptQuestionIds(userId: string, testId: string) {
  const { data, error } = await supabaseAdmin
    .from("assessment_attempt_sets")
    .select("question_ids")
    .eq("user_id", userId)
    .eq("test_id", testId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;
  const ids = (data as unknown as { question_ids?: string[] }).question_ids;
  return Array.isArray(ids) ? ids : null;
}

async function saveAttemptSet(userId: string, testId: string, questionIds: string[], seed: number) {
  // Expected schema (optional): assessment_attempt_sets(id, user_id, test_id, question_ids jsonb, seed, created_at)
  const { error } = await supabaseAdmin.from("assessment_attempt_sets").insert({
    user_id: userId,
    test_id: testId,
    question_ids: questionIds,
    seed,
  });

  if (error) {
    // Ignore if table/column does not exist to keep hackathon-friendly setup.
    return;
  }
}

export function listAssessmentTests(): AssessmentTest[] {
  return loadTests();
}

export async function getAssessmentTestDetail(testId: string, userId?: string, attemptSeed?: number) {
  const test = getTestById(testId) as AssessmentTestWithPool | null;
  if (!test) return null;

  cleanupCache();

  const seed = seedFrom(userId || "guest", testId, attemptSeed);
  let excludeIds: Set<string> | undefined;

  if (userId) {
    const last = await getLastAttemptQuestionIds(userId, testId);
    if (last && last.length > 0) excludeIds = new Set(last);
  }

  let questions: McqQuestionFull[] = [];
  if (test.type === "topic") {
    const pool = getPoolByTopic(test.topic);
    questions = pickWithExclusions(pool, 10, seed, excludeIds);
  } else if (test.pool && test.pool.length > 0) {
    const parts: McqQuestionFull[] = [];
    test.pool.forEach((p, idx) => {
      const pool = getPoolByTopic(p.topic);
      const picked = pickWithExclusions(pool, p.count, seed + idx * 11, excludeIds);
      parts.push(...picked);
    });
    questions = shuffle(parts, seed + 7);
  } else {
    const pool = loadMcqFile(test.mcqFile) as McqQuestionFull[];
    questions = pickWithExclusions(pool, 10, seed, excludeIds);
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
    await saveAttemptSet(
      userId,
      testId,
      shuffledQuestions.map((q) => q.id),
      seed
    );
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
      topic: q.topic,
      mode: q.domain,
      difficulty: q.difficulty,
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
        topic: q.topic,
        mode: q.domain,
        difficulty: q.difficulty,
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

export async function getAttemptStats(params: { userId: string; testId: string }) {
  const setCount = await countAttemptSets(params.userId, params.testId);
  if (setCount !== null) {
    const remaining = Math.max(0, ATTEMPT_LIMIT - setCount);
    return { attempts: setCount, remaining, allowed: setCount < ATTEMPT_LIMIT };
  }

  const test = getTestById(params.testId);
  const topicKey = test?.title || params.testId;
  const { count, error } = await supabaseAdmin
    .from("assessment_attempts")
    .select("id", { count: "exact", head: true })
    .eq("user_id", params.userId)
    .eq("topic", topicKey);

  if (error) {
    return { attempts: 0, remaining: ATTEMPT_LIMIT, allowed: true };
  }

  const attempts = count || 0;
  const remaining = Math.max(0, ATTEMPT_LIMIT - attempts);
  return { attempts, remaining, allowed: attempts < ATTEMPT_LIMIT };
}

export function sessionSeed(sessionId?: string, attemptNumber?: number) {
  if (!sessionId) return undefined;
  const base = hashStringSeed(sessionId);
  return base + (attemptNumber || 0);
}

export async function submitMcqAttempt(params: {
  userId: string;
  testId: string;
  answers: Record<string, number>;
}) {
  const graded = gradeMcq(params.testId, params.answers, params.userId);
  if (!graded) return null;

  const test = getTestById(params.testId);
  const assessmentMode = test?.domain?.toLowerCase() || "assessment";

  const { error } = await supabaseAdmin.from("assessment_attempts").insert({
    user_id: params.userId,
    topic: test?.title || params.testId,
    mode: assessmentMode,
    score: graded.score,
    max_score: graded.maxScore,
  });

  if (error) {
    // Keep flow alive even if assessment_attempts table is missing/misconfigured.
    console.warn(`Assessment attempt store failed: ${error.message}`);
  }

  const perQuestionRows = (graded.results || []).map((r: { topic?: string; mode?: string; difficulty?: string; correct?: boolean }) => ({
    user_id: params.userId,
    session_id: `assessment-${params.testId}`,
    topic: r.topic || test?.topic || test?.title || params.testId,
    mode: (r.mode || assessmentMode || "dsa").toLowerCase(),
    is_correct: !!r.correct,
    hint_level: 0,
    difficulty: r.difficulty || "medium",
  }));

  if (perQuestionRows.length > 0) {
    const progressInsert = await supabaseAdmin.from("progress_records").insert(perQuestionRows);
    if (progressInsert.error) {
      // Keep assessment submission successful even if progress mirror insert fails.
      console.warn(`Progress mirror insert failed: ${progressInsert.error.message}`);
    }
  }

  try {
    recordLocalAssessmentMetrics({
      userId: params.userId,
      topic: test?.title || params.testId,
      score: graded.score,
      maxScore: graded.maxScore,
    });
  } catch (localMetricError: any) {
    console.warn(`Local metrics store failed: ${localMetricError?.message || String(localMetricError)}`);
  }

  return graded;
}

export function submitCodeAttempt(params: { testId: string; questionId: string; language: string; code: string }) {
  const question = getCodingQuestionById(params.questionId);
  if (!question) return null;
  return evaluateCode(question, params.language, params.code);
}














