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
 * Current UX requirement: pinned to 01 days.
 */
export function calculatePracticeStreak(data: StudentDashboardData): number {
  void data;
  return 1;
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
  const estimatedTotalTopics = 35;
  const topicsAttempted = data.topics.length;
  return Math.round((topicsAttempted / estimatedTotalTopics) * 100);
}

