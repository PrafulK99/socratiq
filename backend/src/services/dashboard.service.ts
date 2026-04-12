import { supabaseAdmin } from "../lib/supabase";
import { getProgressByUser } from "./progress.service";
import { getLocalAssessmentDashboard } from "./localMetrics.service";

interface TopicStats {
  topic: string;
  attempts: number;
  correct: number;
  accuracy: number;
}

function mergeTopicStats(...topicLists: TopicStats[][]): TopicStats[] {
  const merged = new Map<string, { attempts: number; correct: number }>();

  for (const list of topicLists) {
    for (const t of list) {
      const current = merged.get(t.topic) || { attempts: 0, correct: 0 };
      current.attempts += t.attempts;
      current.correct += t.correct;
      merged.set(t.topic, current);
    }
  }

  return Array.from(merged.entries()).map(([topic, stats]) => ({
    topic,
    attempts: stats.attempts,
    correct: stats.correct,
    accuracy: stats.attempts > 0 ? stats.correct / stats.attempts : 0,
  }));
}

function buildDashboardFromTopics(topics: TopicStats[]) {
  const strengths = topics.filter((t) => t.accuracy >= 0.7).map((t) => t.topic);
  const weakTopics = topics.filter((t) => t.accuracy < 0.5).map((t) => t.topic);
  const totalAttempts = topics.reduce((sum, t) => sum + t.attempts, 0);
  const totalCorrect = topics.reduce((sum, t) => sum + t.correct, 0);
  const readinessScore = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  return {
    totalAttempts,
    totalCorrect,
    readinessScore,
    strengths,
    weakTopics,
    topics,
  };
}

async function getAssessmentAttemptTopicStats(userId: string): Promise<TopicStats[]> {
  const { data, error } = await supabaseAdmin
    .from("assessment_attempts")
    .select("topic, score, max_score")
    .eq("user_id", userId);

  if (error) {
    return [];
  }

  const map = new Map<string, { attempts: number; correct: number }>();
  for (const row of data || []) {
    const topic = row.topic || "assessment";
    const maxScore = Number(row.max_score || 0);
    const score = Number(row.score || 0);

    const current = map.get(topic) || { attempts: 0, correct: 0 };
    current.attempts += maxScore;
    current.correct += score;
    map.set(topic, current);
  }

  return Array.from(map.entries()).map(([topic, stats]) => ({
    topic,
    attempts: stats.attempts,
    correct: stats.correct,
    accuracy: stats.attempts > 0 ? stats.correct / stats.attempts : 0,
  }));
}

export async function getStudentDashboard(userId: string) {
  let progress: Awaited<ReturnType<typeof getProgressByUser>> = [];
  try {
    progress = await getProgressByUser(userId);
  } catch {
    // If RLS blocks progress_records, continue with other sources.
    progress = [];
  }

  const progressMap = new Map<string, { attempts: number; correct: number }>();
  for (const r of progress) {
    const current = progressMap.get(r.topic) || { attempts: 0, correct: 0 };
    current.attempts += 1;
    if (r.is_correct) current.correct += 1;
    progressMap.set(r.topic, current);
  }

  const progressTopics: TopicStats[] = Array.from(progressMap.entries()).map(([topic, stats]) => ({
    topic,
    attempts: stats.attempts,
    correct: stats.correct,
    accuracy: stats.attempts > 0 ? stats.correct / stats.attempts : 0,
  }));

  const assessmentTopics = await getAssessmentAttemptTopicStats(userId);
  const localFallback = getLocalAssessmentDashboard(userId);

  const mergedTopics = mergeTopicStats(progressTopics, assessmentTopics, localFallback.topics as TopicStats[]);
  return buildDashboardFromTopics(mergedTopics);
}

export async function getInstructorDashboard() {
  const { data, error } = await supabaseAdmin
    .from("progress_records")
    .select("user_id, topic, is_correct, created_at");

  if (error) {
    throw new Error(`Failed to fetch instructor dashboard data: ${error.message}`);
  }

  const records = data || [];
  const byUser = new Map<string, { userId: string; attempts: number; correct: number }>();
  const topicStats = new Map<string, { topic: string; attempts: number; correct: number }>();

  for (const r of records) {
    const userStats = byUser.get(r.user_id) || { userId: r.user_id, attempts: 0, correct: 0 };
    userStats.attempts += 1;
    if (r.is_correct) userStats.correct += 1;
    byUser.set(r.user_id, userStats);

    const topic = topicStats.get(r.topic) || { topic: r.topic, attempts: 0, correct: 0 };
    topic.attempts += 1;
    if (r.is_correct) topic.correct += 1;
    topicStats.set(r.topic, topic);
  }

  const students = Array.from(byUser.values()).map((s) => ({
    ...s,
    accuracy: s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : 0,
  }));

  const topics = Array.from(topicStats.values()).map((t) => ({
    ...t,
    accuracy: t.attempts > 0 ? Math.round((t.correct / t.attempts) * 100) : 0,
  }));

  return {
    students,
    topics,
    totalStudents: students.length,
    totalAttempts: records.length,
  };
}
