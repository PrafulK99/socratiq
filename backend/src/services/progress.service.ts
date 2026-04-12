import { supabaseAdmin } from "../lib/supabase";

export interface ProgressRecordInput {
  userId: string;
  sessionId: string;
  topic: string;
  mode: "dsa" | "aptitude";
  isCorrect: boolean;
  hintLevel?: number;
  difficulty?: "easy" | "medium" | "hard";
}

export interface ProgressRecord {
  id?: string;
  user_id: string;
  session_id: string;
  topic: string;
  mode: "dsa" | "aptitude" | string;
  is_correct: boolean;
  hint_level?: number | null;
  difficulty?: string | null;
  created_at?: string;
}

export async function recordProgress(input: ProgressRecordInput) {
  const { error } = await supabaseAdmin.from("progress_records").insert({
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

function sortByCreatedAt<T extends { created_at?: string }>(rows: T[]) {
  return rows.sort((a, b) => {
    const aTime = a.created_at ? Date.parse(a.created_at) : 0;
    const bTime = b.created_at ? Date.parse(b.created_at) : 0;
    return aTime - bTime;
  });
}

export async function getProgressByUser(userId: string): Promise<ProgressRecord[]> {
  const { data, error } = await supabaseAdmin
    .from("progress_records")
    .select("id, user_id, session_id, topic, mode, is_correct, hint_level, difficulty, created_at")
    .eq("user_id", userId);

  if (error) {
    throw new Error(`Failed to fetch progress: ${error.message}`);
  }

  return sortByCreatedAt((data || []) as unknown as ProgressRecord[]);
}

export async function getProgressByUserTopic(userId: string, topic: string): Promise<ProgressRecord[]> {
  const { data, error } = await supabaseAdmin
    .from("progress_records")
    .select("id, user_id, session_id, topic, mode, is_correct, hint_level, difficulty, created_at")
    .eq("user_id", userId)
    .eq("topic", topic);

  if (error) {
    throw new Error(`Failed to fetch progress: ${error.message}`);
  }

  return sortByCreatedAt((data || []) as unknown as ProgressRecord[]);
}
