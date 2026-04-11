import { supabase } from "../lib/supabase";

export interface ProgressRecordInput {
  userId: string;
  sessionId: string;
  topic: string;
  mode: "dsa" | "aptitude";
  isCorrect: boolean;
  hintLevel?: number;
  difficulty?: "easy" | "medium" | "hard";
}

export async function recordProgress(input: ProgressRecordInput) {
  const { error } = await supabase.from("progress_records").insert({
    user_id: input.userId,
    session_id: input.sessionId,
    topic: input.topic,
    mode: input.mode,
    is_correct: input.isCorrect,
    hint_level: input.hintLevel ?? 0,
    difficulty: input.difficulty || "easy",
  });

  if (error) {
    throw new Error(`Failed to record progress: ${error.message}`);
  }

  return { ok: true };
}

export async function getProgressByUser(userId: string) {
  const { data, error } = await supabase
    .from("progress_records")
    .select("id, user_id, session_id, topic, mode, is_correct, hint_level, difficulty, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch progress: ${error.message}`);
  }

  return data || [];
}

export async function getProgressByUserTopic(userId: string, topic: string) {
  const { data, error } = await supabase
    .from("progress_records")
    .select("id, user_id, session_id, topic, mode, is_correct, hint_level, difficulty, created_at")
    .eq("user_id", userId)
    .eq("topic", topic)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch progress: ${error.message}`);
  }

  return data || [];
}
