import { geminiModel } from "../lib/gemini";
import type { ChatMessage } from "../types/chat.types";

interface GenerateTutorReplyInput {
  message: string;
  topic?: string;
  mode?: "dsa" | "aptitude";
  history: ChatMessage[];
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

export async function generateTutorReply(input: GenerateTutorReplyInput): Promise<string> {
  const { message, topic, history, mode } = input;

  const topicLine = topic ? `Topic: ${topic}` : "Topic: (not provided)";
  const modeLine = mode ? `Mode: ${mode}` : "Mode: (not provided)";
  const historyText = history
    .map((m) => `${m.role === "assistant" ? "Assistant" : "User"}: ${m.content}`)
    .join("\n");

  const prompt = `${SYSTEM_INSTRUCTIONS}\n${modeLine}\n${topicLine}\n\nConversation so far:\n${historyText}\n\nUser: ${message}\nAssistant:`;

  const result = await geminiModel.generateContent(prompt);
  const text = result.response.text();
  return text.trim();
}
