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
  conceptualDepth: number;
  implementationSkill: number;
  criticalReasoning: number;
}

export async function getProgressByUser(_userId: string): Promise<ProgressRecord[]> {
  try {
    return await apiFetch<ProgressRecord[]>('/progress/user', { method: 'GET' });
  } catch (err) {
    console.error('Failed to fetch progress:', err);
    return [];
  }
}

export async function getProgressByTopic(_userId: string, topic: string): Promise<ProgressRecord[]> {
  try {
    return await apiFetch<ProgressRecord[]>(`/progress/user/topic/${encodeURIComponent(topic)}`, {
      method: 'GET',
    });
  } catch (err) {
    console.error(`Failed to fetch progress for topic ${topic}:`, err);
    return [];
  }
}

export function computeMetrics(records: ProgressRecord[]): ProgressMetrics {
  if (records.length === 0) {
    return {
      conceptualDepth: 0,
      implementationSkill: 0,
      criticalReasoning: 0,
    };
  }

  const correctCount = records.filter((r) => r.is_correct).length;
  const conceptualDepth = Math.round((correctCount / records.length) * 100);

  const hardRecords = records.filter((r) => r.difficulty === 'hard');
  const implementationSkill =
    hardRecords.length > 0
      ? Math.round((hardRecords.filter((r) => r.is_correct).length / hardRecords.length) * 100)
      : conceptualDepth;

  const avgHintLevel = records.reduce((sum, r) => sum + (r.hint_level ?? 0), 0) / records.length;
  const criticalReasoning = Math.max(0, Math.round(100 - avgHintLevel * 20));

  return {
    conceptualDepth,
    implementationSkill,
    criticalReasoning,
  };
}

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

export function evaluateAnswerCorrectness(aiResponse: string): boolean {
  const correctPatterns = [
    /exactly|right|correct|perfect|spot on|absolutely|precisely|well done|excellent|that's right|indeed|you've|you're right|that's correct/i,
    /you.*right|you.*correct/i,
  ];

  const incorrectPatterns = [
    /not.*quite|not.*right|close|almost|that's not|incorrect|wrong|not exactly|let's try|think again/i,
  ];

  const isCorrect = correctPatterns.some((pattern) => pattern.test(aiResponse));
  const isIncorrect = incorrectPatterns.some((pattern) => pattern.test(aiResponse));

  return isCorrect && !isIncorrect;
}

export function countHintRequests(userMessage: string): number {
  const hintPatterns = [
    /hint|help|clue|stuck|don't know|not sure|confused|can't figure|i need|give me/i,
  ];

  const matches = userMessage.match(new RegExp(hintPatterns.map((p) => p.source).join('|'), 'gi'));
  return matches ? matches.length : 0;
}
