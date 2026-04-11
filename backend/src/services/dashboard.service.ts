import { supabase } from "../lib/supabase";
import { getProgressByUser } from "./progress.service";

interface TopicStats {
  topic: string;
  attempts: number;
  correct: number;
  accuracy: number;
}

export async function getStudentDashboard(userId: string) {
  const records = await getProgressByUser(userId);

  const byTopic = new Map<string, TopicStats>();
  for (const r of records) {
    const stats = byTopic.get(r.topic) || {
      topic: r.topic,
      attempts: 0,
      correct: 0,
      accuracy: 0,
    };
    stats.attempts += 1;
    if (r.is_correct) stats.correct += 1;
    stats.accuracy = stats.attempts > 0 ? stats.correct / stats.attempts : 0;
    byTopic.set(r.topic, stats);
  }

  const topics = Array.from(byTopic.values());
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

export async function getInstructorDashboard() {
  const { data, error } = await supabase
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
