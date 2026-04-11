import { getSessionHistory } from "./chat.service";
import { getProgressByUser } from "./progress.service";
import type { ChatMessage } from "../types/chat.types";

export interface AnalysisResult {
  weakTopics: string[];
  strengths: string[];
  mistakePatterns: string[];
  readinessScore: number;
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

  const strengths: string[] = [];

  if (weakTopics.length === 0 && userMessages.length > 0) {
    weakTopics.push("general");
  }

  const recommendation =
    weakTopics.length > 0
      ? `Focus on ${weakTopics.join(", ")}. Try explaining the concept in your own words before solving.`
      : "Keep practicing with step-by-step reasoning and summarize your approach after each attempt.";

  return {
    weakTopics,
    strengths,
    mistakePatterns: Array.from(mistakePatterns),
    readinessScore: 0,
    recommendation,
  };
}

function analyzeProgress(progress: Array<{ topic: string; is_correct: boolean }>): Pick<AnalysisResult, "weakTopics" | "strengths" | "readinessScore"> {
  const topicStats = new Map<string, { attempts: number; correct: number }>();
  for (const record of progress) {
    const stats = topicStats.get(record.topic) || { attempts: 0, correct: 0 };
    stats.attempts += 1;
    if (record.is_correct) stats.correct += 1;
    topicStats.set(record.topic, stats);
  }

  const strengths: string[] = [];
  const weakTopics: string[] = [];
  let totalAttempts = 0;
  let totalCorrect = 0;

  for (const [topic, stats] of topicStats.entries()) {
    totalAttempts += stats.attempts;
    totalCorrect += stats.correct;
    const accuracy = stats.attempts > 0 ? stats.correct / stats.attempts : 0;
    if (accuracy >= 0.7) strengths.push(topic);
    if (accuracy < 0.5) weakTopics.push(topic);
  }

  const readinessScore = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  return { weakTopics, strengths, readinessScore };
}

export async function analyzeSession(sessionId: string): Promise<AnalysisResult> {
  const history = await getSessionHistory(sessionId);
  return analyzeMessages(history);
}

export async function analyzeUser(userId: string): Promise<AnalysisResult> {
  const progress = await getProgressByUser(userId);
  const derived = analyzeProgress(progress);

  return {
    weakTopics: derived.weakTopics,
    strengths: derived.strengths,
    mistakePatterns: [],
    readinessScore: derived.readinessScore,
    recommendation:
      derived.weakTopics.length > 0
        ? `Spend extra time on ${derived.weakTopics.join(", ")}. Aim for 70%+ accuracy before assessment.`
        : "Keep pushing into harder problems and summarize your solution approach.",
  };
}
