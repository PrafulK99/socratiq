import { supabase } from "../lib/supabase";
import { generateTutorReply } from "./gemini.service";
import type { ChatMessage } from "../types/chat.types";

interface HandleChatInput {
  sessionId: string;
  message: string;
  topic?: string;
}

const HISTORY_LIMIT = 20;

export async function getSessionHistory(sessionId: string): Promise<ChatMessage[]> {
  const { data, error } = await supabase
    .from("messages")
    .select("id, session_id, role, content, topic, created_at")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: true })
    .limit(HISTORY_LIMIT);

  if (error) {
    throw new Error(`Failed to fetch history: ${error.message}`);
  }

  return (data || []) as ChatMessage[];
}

async function insertMessage(message: ChatMessage): Promise<void> {
  const { error } = await supabase.from("messages").insert({
    session_id: message.session_id,
    role: message.role,
    content: message.content,
    topic: message.topic || null,
  });

  if (error) {
    throw new Error(`Failed to save message: ${error.message}`);
  }
}

export async function handleChat(input: HandleChatInput): Promise<string> {
  const { sessionId, message, topic } = input;

  const history = await getSessionHistory(sessionId);

  const userMessage: ChatMessage = {
    session_id: sessionId,
    role: "user",
    content: message,
    topic: topic || null,
  };

  await insertMessage(userMessage);

  const promptHistory = [...history, userMessage];

  const reply = await generateTutorReply({
    message,
    topic,
    history: promptHistory,
  });

  const assistantMessage: ChatMessage = {
    session_id: sessionId,
    role: "assistant",
    content: reply,
    topic: topic || null,
  };

  await insertMessage(assistantMessage);

  return reply;
}
