import { supabase } from "../lib/supabase";
import { generateTutorReply } from "./gemini.service";
import type { ChatMessage } from "../types/chat.types";
import { getProgressByUserTopic } from "./progress.service";
import { findBestQnaMatch } from "./qna.service";
import { normalizeText } from "../utils/textMatch";
import {
  getOrCreateSession,
  evaluateAndProgress,
  isFirstMessage,
  getStagePrompt,
  detectTopic,
} from "./session.service";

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

async function insertMessage(
  message: ChatMessage & {
    user_id?: string | null;
    mode?: string | null;
    response_source?: string | null;
  }
): Promise<void> {
  const basePayload: Record<string, unknown> = {
    session_id: message.session_id,
    role: message.role,
    content: message.content,
    topic: message.topic || null,
    mode: message.mode || null,
    user_id: message.user_id || null,
    response_source: message.response_source || null,
  };

  let payload = { ...basePayload };
  let { error } = await supabase.from("messages").insert(payload);

  const retryWithout = async (field: string) => {
    if (field in payload) {
      const { [field]: _removed, ...rest } = payload;
      payload = rest;
      const retry = await supabase.from("messages").insert(payload);
      return retry.error;
    }
    return null;
  };

  if (error && error.message.includes("mode")) {
    error = (await retryWithout("mode")) || error;
  }
  if (error && error.message.includes("user_id")) {
    error = (await retryWithout("user_id")) || error;
  }
  if (error && error.message.includes("response_source")) {
    error = (await retryWithout("response_source")) || error;
  }

  if (
    error &&
    (error.message.includes("user_id") ||
      error.message.includes("mode") ||
      error.message.includes("response_source"))
  ) {
    return;
  }

  if (error) {
    throw new Error(`Failed to save message: ${error.message}`);
  }
}

function estimateHintLevel(message: string): number {
  const lowered = message.toLowerCase();
  if (
    lowered.includes("confused") ||
    lowered.includes("stuck") ||
    lowered.includes("lost")
  )
    return 2;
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

function buildLocalAnswer(matchAnswer: string, followUp?: string) {
  if (!followUp) return matchAnswer.trim();
  return `${matchAnswer.trim()}\n\n${followUp.trim()}`;
}

function quotaFallback(message: string, topic?: string) {
  const topicLine = topic ? `Topic: ${topic}.` : "";
  return `I'm temporarily rate-limited on the AI service. ${topicLine} Can you restate your goal in one sentence and tell me what you've tried so far?`;
}

export async function handleChat(input: HandleChatInput) {
  const { sessionId, message, topic, mode, userId } = input;

  const history = await getSessionHistory(sessionId);

  // --- Session state layer: initialize or retrieve the Socratic session ---
  // On first message, detect topic from user input if not explicitly provided
  const resolvedTopic = topic || detectTopic(message);
  const session = getOrCreateSession(sessionId, resolvedTopic);

  const userMessage: ChatMessage & {
    user_id?: string | null;
    mode?: string | null;
  } = {
    session_id: sessionId,
    role: "user",
    content: message,
    topic: session.topic || null,
    mode: mode || null,
    user_id: userId,
  };

  await insertMessage(userMessage);

  let reply = "";
  let responseSource:
    | "database_file"
    | "gemini"
    | "fallback"
    | "session_stage" = "gemini";

  // --- Stage-based response: first message gets the opening Socratic question ---
  if (isFirstMessage(sessionId, history.length)) {
    reply = getStagePrompt(session.stage, session.topic);
    responseSource = "session_stage";
  } else {
    // --- Evaluate user message for stage transitions via keyword rules ---
    const { transitioned, stagePrompt } = evaluateAndProgress(
      sessionId,
      message
    );

    if (transitioned && stagePrompt) {
      // Stage advanced -- return the guided stage prompt directly (no AI call)
      reply = stagePrompt;
      responseSource = "session_stage";
    } else {
      // No stage transition -- fall through to existing QnA match or Gemini
      const normalized = normalizeText(message);
      const qnaMatch = findBestQnaMatch({
        mode,
        topic,
        message: normalized,
      });

      if (qnaMatch) {
        reply = buildLocalAnswer(
          qnaMatch.entry.answer,
          qnaMatch.entry.followUpQuestion
        );
        responseSource = "database_file";
      } else {
        const promptHistory = [...history, userMessage];
        try {
          // Pass stage context to Gemini for stage-aware refinement
          const tutorReply = await generateTutorReply({
            message,
            topic,
            mode,
            history: promptHistory,
            stage: session.stage,
          });
          reply = tutorReply.message;
<<<<<<< Updated upstream
          responseSource = tutorReply.isFromGemini ? "gemini" : "fallback";
=======
          responseSource = "gemini";
>>>>>>> Stashed changes
        } catch (err) {
          reply = quotaFallback(message, topic);
          responseSource = "fallback";
        }
      }
    }
  }

  const assistantMessage: ChatMessage & {
    user_id?: string | null;
    mode?: string | null;
    response_source?: string | null;
  } = {
    session_id: sessionId,
    role: "assistant",
    content: reply,
    topic: topic || null,
    mode: mode || null,
    user_id: userId,
    response_source: responseSource,
  };

  await insertMessage(assistantMessage);

  const hintLevel = estimateHintLevel(message);
  const nextDifficulty = await computeNextDifficulty(userId, topic);

  // --- Return session state alongside existing response fields ---
  return {
    reply,
    hintLevel,
    nextDifficulty,
    responseSource,
    session: {
      sessionId: session.sessionId,
      topic: session.topic,
      stage: session.stage,
      progress: session.progress,
    },
  };
}
