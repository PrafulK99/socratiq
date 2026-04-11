import { supabase } from "../lib/supabase";
import { generateTutorReply } from "./gemini.service";
import type { ChatMessage } from "../types/chat.types";
import { getProgressByUserTopic } from "./progress.service";

interface HandleChatInput {
  userId: string;
  sessionId: string;
  message: string;
  topic?: string;
  mode?: "dsa" | "aptitude";
}

const HISTORY_LIMIT = 20;

async function fetchHistory(sessionId: string) {
  return supabase
    .from("messages")
    .select()
    .eq("session_id", sessionId)
    .limit(HISTORY_LIMIT);
}

export async function getSessionHistory(sessionId: string): Promise<ChatMessage[]> {
  const { data, error } = await fetchHistory(sessionId);

  if (error && error.message.includes("WITHIN GROUP")) {
    return [];
  }

  if (error) {
    return [];
  }

  const rows = (data || []) as unknown as ChatMessage[];
  rows.sort((a, b) => {
    const aTime = a.created_at ? Date.parse(a.created_at) : 0;
    const bTime = b.created_at ? Date.parse(b.created_at) : 0;
    return aTime - bTime;
  });
  return rows;
}

async function insertMessage(message: ChatMessage & { user_id?: string | null; mode?: string | null }): Promise<void> {
  const basePayload = {
    session_id: message.session_id,
    role: message.role,
    content: message.content,
    topic: message.topic || null,
    mode: message.mode || null,
    user_id: message.user_id || null,
  };

  let payload: Record<string, unknown> = { ...basePayload };
  let { error } = await supabase.from("messages").insert(payload);

  if (error && error.message.includes("mode")) {
    const { mode, ...rest } = payload;
    payload = rest;
    const retry = await supabase.from("messages").insert(payload);
    error = retry.error;
  }

  if (error && error.message.includes("user_id")) {
    const { user_id, ...rest } = payload;
    payload = rest;
    const retry = await supabase.from("messages").insert(payload);
    error = retry.error;
  }

  if (error) {
    throw new Error(`Failed to save message: ${error.message}`);
  }
}

function estimateHintLevel(message: string): number {
  const lowered = message.toLowerCase();
  if (lowered.includes("confused") || lowered.includes("stuck") || lowered.includes("lost")) return 2;
  if (lowered.includes("not sure") || lowered.includes("no idea")) return 1;
  return 0;
}

async function computeNextDifficulty(userId: string, topic?: string) {
  if (!topic) return "easy" as const;
  const progress = await getProgressByUserTopic(userId, topic);
  const recent = progress.slice(-5);
  if (recent.length === 0) return "easy" as const;
  const correct = recent.filter((r) => r.is_correct).length;
  const accuracy = correct / recent.length;
  if (accuracy >= 0.8) return "hard" as const;
  if (accuracy >= 0.6) return "medium" as const;
  return "easy" as const;
}

export async function handleChat(input: HandleChatInput) {
  const { sessionId, message, topic, mode, userId } = input;

  const history = await getSessionHistory(sessionId);

  const userMessage: ChatMessage & { user_id?: string | null; mode?: string | null } = {
    session_id: sessionId,
    role: "user",
    content: message,
    topic: topic || null,
    mode: mode || null,
    user_id: userId,
  };

  await insertMessage(userMessage);

  const promptHistory = [...history, userMessage];

  const reply = await generateTutorReply({
    message,
    topic,
    mode,
    history: promptHistory,
  });

  const assistantMessage: ChatMessage & { user_id?: string | null; mode?: string | null } = {
    session_id: sessionId,
    role: "assistant",
    content: reply,
    topic: topic || null,
    mode: mode || null,
    user_id: userId,
  };

  await insertMessage(assistantMessage);

  const hintLevel = estimateHintLevel(message);
  const nextDifficulty = await computeNextDifficulty(userId, topic);

  return { reply, hintLevel, nextDifficulty };
}
