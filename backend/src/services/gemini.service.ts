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
 * with the current Socratic learning phase for Binary Search.
 */
const STAGE_CONTEXT: Record<SessionStage, string> = {
  prerequisite: "Student is learning prerequisites. Ask if they understand sorted arrays. Guide them to explain why sorting matters.",
  intuition: "Student is building intuition. Ask them to imagine practical scenarios. Guide them to think about more efficient approaches than linear search.",
  problem: "Student is identifying the problem. Encourage them to think about dividing the search space. Questions: How can we eliminate half? How does one comparison help?",
  concept: "Student is grasping the core concept. Explain binary search simply: pick middle, compare, eliminate half. Use a small example like [1, 3, 5, 7, 9].",
  reinforcement: "Student understands the concept. Ask specific directional questions: If middle < target, which side do we search? Why? Guide pointer movement thinking.",
  assessment: "Student is ready for assessment. Ask conceptual and scenario questions. Example: 'In array [1,3,5,7,9], searching for 7, what's the first middle value we check?'",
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
