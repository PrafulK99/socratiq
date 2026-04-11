import { getSessionHistory } from "./chat.service";
import type { ChatMessage } from "../types/chat.types";

export interface AnalysisResult {
  weakTopics: string[];
  mistakePatterns: string[];
  recommendation: string;
}

const CONFUSION_KEYWORDS = [
  "don't understand",
  "dont understand",
  "confused",
  "not sure",
  "no idea",
  "stuck",
  "i'm lost",
  "im lost",
  "help",
];

function containsAny(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((k) => lower.includes(k));
}

function analyzeMessages(messages: ChatMessage[]): AnalysisResult {
  const userMessages = messages.filter((m) => m.role === "user");
  const weakTopicScores = new Map<string, number>();
  const mistakePatterns = new Set<string>();

  for (const msg of userMessages) {
    const content = msg.content || "";
    const topic = msg.topic || "general";

    if (containsAny(content, CONFUSION_KEYWORDS)) {
      weakTopicScores.set(topic, (weakTopicScores.get(topic) || 0) + 1);
      mistakePatterns.add("low confidence / uncertainty");
    }

    if (content.toLowerCase().includes("formula") || content.toLowerCase().includes("equation")) {
      mistakePatterns.add("formula recall issues");
    }

    if (content.toLowerCase().includes("definition") || content.toLowerCase().includes("meaning")) {
      mistakePatterns.add("concept clarity gaps");
    }

    if (content.toLowerCase().includes("steps") || content.toLowerCase().includes("process")) {
      mistakePatterns.add("procedural sequencing gaps");
    }
  }

  const weakTopics = [...weakTopicScores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([topic]) => topic)
    .slice(0, 5);

  if (weakTopics.length === 0 && userMessages.length > 0) {
    weakTopics.push("general");
  }

  const recommendation =
    weakTopics.length > 0
      ? `Focus on ${weakTopics.join(", ")}. Try explaining the concept in your own words before solving.`
      : "Keep practicing with step-by-step reasoning and summarize your approach after each attempt.";

  return {
    weakTopics,
    mistakePatterns: Array.from(mistakePatterns),
    recommendation,
  };
}

export async function analyzeSession(sessionId: string): Promise<AnalysisResult> {
  const history = await getSessionHistory(sessionId);
  return analyzeMessages(history);
}
