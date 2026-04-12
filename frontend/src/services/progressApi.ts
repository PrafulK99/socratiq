import { apiFetch } from '../lib/api';

export interface ProgressRecord {
  id?: string;
  user_id: string;
  session_id: string;
  topic: string;
  mode: 'dsa' | 'aptitude' | string;
  is_correct: boolean;
  hint_level?: number | null;
  difficulty?: string | null;
  created_at?: string;
}

export interface ProgressMetrics {
  conceptualDepth: number;      // % of correct answers
  implementationSkill: number;  // Success rate on harder problems
  criticalReasoning: number;    // Inverse of hint usage
}

/**
 * Fetch all progress records for the current user
 */
export async function getProgressByUser(userId: string): Promise<ProgressRecord[]> {
  try {
    const data = await apiFetch<ProgressRecord[]>(`/progress/user/${userId}`, {
      method: 'GET',
    });
    return data;
  } catch (err) {
    console.error('Failed to fetch progress:', err);
    return [];
  }
}

/**
 * Fetch progress records for a specific topic
 */
export async function getProgressByTopic(userId: string, topic: string): Promise<ProgressRecord[]> {
  try {
    const data = await apiFetch<ProgressRecord[]>(`/progress/user/${userId}/topic/${topic}`, {
      method: 'GET',
    });
    return data;
  } catch (err) {
    console.error(`Failed to fetch progress for topic ${topic}:`, err);
    return [];
  }
}

/**
 * Compute progress metrics from raw progress records
 */
export function computeMetrics(records: ProgressRecord[]): ProgressMetrics {
  if (records.length === 0) {
    return {
      conceptualDepth: 0,
      implementationSkill: 0,
      criticalReasoning: 0,
    };
  }

  // Conceptual Depth: % of correct answers overall
  const correctCount = records.filter((r) => r.is_correct).length;
  const conceptualDepth = Math.round((correctCount / records.length) * 100);

  // Implementation Skill: Success rate on hard problems
  const hardRecords = records.filter((r) => r.difficulty === 'hard');
  const implementationSkill =
    hardRecords.length > 0
      ? Math.round((hardRecords.filter((r) => r.is_correct).length / hardRecords.length) * 100)
      : conceptualDepth; // Fallback if no hard problems yet

  // Critical Reasoning: Inverse of hint usage (fewer hints = better)
  const avgHintLevel = records.reduce((sum, r) => sum + (r.hint_level ?? 0), 0) / records.length;
  const criticalReasoning = Math.max(0, Math.round(100 - avgHintLevel * 20)); // Scale hint level (0-5) to 0-100

  return {
    conceptualDepth,
    implementationSkill,
    criticalReasoning,
  };
}

/**
 * Record a single answer/progress entry
 */
export async function recordProgress(data: {
  sessionId: string;
  topic: string;
  mode: string;
  isCorrect: boolean;
  hintLevel: number;
  difficulty: string;
}): Promise<void> {
  try {
    await apiFetch('/progress', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.error('Failed to record progress:', err);
  }
}

/**
 * Evaluate if a student answer is correct based on AI feedback
 * Parse the Socratiq response to infer correctness
 */
export function evaluateAnswerCorrectness(aiResponse: string): boolean {
  const correctPatterns = [
    /exactly|right|correct|perfect|spot on|absolutely|precisely|well done|excellent|that's right|indeed|you've|you're right|that's correct/i,
    /you.*right|you.*correct/i,
  ];

  const incorrectPatterns = [
    /not.*quite|not.*right|close|almost|that's not|incorrect|wrong|not exactly|let's try|think again/i,
  ];

  const isCorrect = correctPatterns.some(pattern => pattern.test(aiResponse));
  const isIncorrect = incorrectPatterns.some(pattern => pattern.test(aiResponse));

  // Consider correct if positive feedback and no explicit negative
  return isCorrect && !isIncorrect;
}

/**
 * Detect hint requests in user message
 */
export function countHintRequests(userMessage: string): number {
  const hintPatterns = [
    /hint|help|clue|stuck|don't know|not sure|confused|can't figure|i need|give me/i,
  ];

  const matches = userMessage.match(new RegExp(hintPatterns.map(p => p.source).join('|'), 'gi'));
  return matches ? matches.length : 0;
}
