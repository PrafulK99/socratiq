import { geminiModel } from "../lib/gemini";
import type { ChatMessage, SessionStage } from "../types/chat.types";

interface GenerateTutorReplyInput {
  message: string;
  topic?: string;
  mode?: "dsa" | "aptitude";
  history: ChatMessage[];
  stage?: SessionStage;
}

const SYSTEM_INSTRUCTIONS = `You are Socratiq, an AI thinking coach and Socratic tutor.
Rules:
- Never provide direct answers immediately.
- Guide the learner with questions first.
- Offer hints step by step.
- Encourage reasoning and reflection.
- Be concise, supportive, and friendly.
- If the user asks for the final answer, ask them to attempt a step before proceeding.
- Focus on DSA and aptitude coaching.`;

/**
 * Stage-specific guidance injected into the prompt so Gemini stays aligned
 * with the current Socratic learning phase.
 */
const STAGE_CONTEXT: Record<SessionStage, string> = {
  start: "The student is just starting. Focus on prerequisites — ask what conditions the data must satisfy.",
  prerequisite: "The student understands prerequisites. Guide them toward the core concept.",
  concept: "The student grasps the high-level idea. Push them to think about how the search space shrinks.",
  implementation: "The student understands the concept. Guide them on pointer/index manipulation details.",
  edge: "The student can implement the basics. Challenge them with edge cases like duplicates or boundary conditions.",
};

export async function generateTutorReply(input: GenerateTutorReplyInput): Promise<string> {
  const { message, topic, history, mode, stage } = input;

  const topicLine = topic ? `Topic: ${topic}` : "Topic: (not provided)";
  const modeLine = mode ? `Mode: ${mode}` : "Mode: (not provided)";
  const stageLine = stage ? `Current learning stage: ${stage}. ${STAGE_CONTEXT[stage]}` : "";
  const historyText = history
    .map((m) => `${m.role === "assistant" ? "Assistant" : "User"}: ${m.content}`)
    .join("\n");

  const prompt = `${SYSTEM_INSTRUCTIONS}\n${modeLine}\n${topicLine}\n${stageLine}\n\nConversation so far:\n${historyText}\n\nUser: ${message}\nAssistant (keep to 2-3 lines max):`;

  const result = await geminiModel.generateContent(prompt);
  const text = result.response.text();
  return text.trim();
}
