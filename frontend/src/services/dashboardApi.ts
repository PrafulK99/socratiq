import { apiFetch } from '../lib/api';

export interface TopicStats {
  topic: string;
  attempts: number;
  correct: number;
  accuracy: number;
}

export interface StudentDashboardData {
  totalAttempts: number;
  totalCorrect: number;
  readinessScore: number;
  strengths: string[];
  weakTopics: string[];
  topics: TopicStats[];
}

/**
 * Fetch student dashboard data (accuracy, problem count, topic stats)
 */
export async function getStudentDashboard(): Promise<StudentDashboardData> {
  return apiFetch<StudentDashboardData>('/dashboard/student');
}

/**
 * Calculate practice streak days from dashboard data
 * For now, returns a simple calculation; in future could track actual streak
 */
export function calculatePracticeStreak(data: StudentDashboardData): number {
  // Simple heuristic: estimate days based on attempts
  // Assume ~3 attempts per day on average
  return Math.max(1, Math.ceil(data.totalAttempts / 3));
}

/**
 * Get top performing topics (strengths)
 */
export function getStrongTopics(data: StudentDashboardData): string[] {
  return data.strengths || [];
}

/**
 * Get topics needing improvement (weaknesses)
 */
export function getWeakTopics(data: StudentDashboardData): string[] {
  return data.weakTopics || [];
}

/**
 * Calculate curriculum completion percentage
 * Based on unique topics attempted vs estimated total topics
 */
export function calculateCurriculumProgress(data: StudentDashboardData): number {
  // Estimate total curriculum topics (DSA + Aptitude typically ~30-40 topics)
  const estimatedTotalTopics = 35;
  const topicsAttempted = data.topics.length;
  return Math.round((topicsAttempted / estimatedTotalTopics) * 100);
}
