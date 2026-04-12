/**
 * Session State Manager
 * Manages Socratiq learning session progression using rule-based keyword matching.
 * Each session tracks its current stage and progress through a guided learning flow.
 *
 * Stage flow: prerequisite → intuition → problem → concept → reinforcement → assessment
 * Transitions are driven by keyword detection in user messages (no ML).
 * Supports multiple topics: binary_search, two_pointers, sliding_window.
 */

import type { SessionStage } from "../types/chat.types";

/** Supported topic keys for the Socratiq dialogue engine */
export type TopicKey = "binary_search" | "two_pointers" | "sliding_window";

export interface SessionState {
  sessionId: string;
  topic: TopicKey | null;  /**< null = free chat mode, otherwise structured topic */
  stage: SessionStage;
  progress: number; // 0-100, incremented as stages advance
}

// In-memory store keyed by sessionId. Lightweight — no DB needed for session stage.
const sessionStore = new Map<string, SessionState>();

// ─── Per-Topic Stage Prompts ─────────────────────────────────────────────────

interface TransitionRule {
  keywords: string[];
  fromStage: SessionStage;
  toStage: SessionStage;
  progressValue: number;
}

interface TopicFlow {
  prompts: Record<SessionStage, string>;
  rules: TransitionRule[];
}

/**
 * Per-topic Socratiq stage prompts and keyword-based transition rules.
 * Each topic defines its own learning flow using the shared stage sequence.
 */
const TOPIC_FLOWS: Record<TopicKey, TopicFlow> = {
  // ── Binary Search ────────────────────────────────────────────────────────
  binary_search: {
    prompts: {
      prerequisite:
        "Do you know what a sorted array is? Why might that be important for searching?",
      intuition:
        "Good! Now imagine you have a phone book with names in alphabetical order. How would you find a specific person — would you check every page one by one?",
      problem:
        "Right! So a smarter approach exists. Can you think of a way to eliminate half the search space with just one comparison?",
      concept:
        "Excellent insight! We split the array in half and eliminate one half. Can you explain what happens when we find the middle element?",
      reinforcement:
        "Great! Now, if the middle element is smaller than our target, which half do we search next — left or right? Why?",
      assessment:
        "Perfect! Let's verify your understanding. If we're searching for 7 in the array [1, 3, 5, 7, 9, 11], what would be our first middle value check?",
    },
    rules: [
      {
        keywords: ["sorted", "sort", "order", "ordered", "ascending", "alphabetical", "sequence"],
        fromStage: "prerequisite",
        toStage: "intuition",
        progressValue: 20,
      },
      {
        keywords: ["half", "halve", "middle", "skip", "eliminate", "smart", "faster", "efficient", "divide"],
        fromStage: "intuition",
        toStage: "problem",
        progressValue: 40,
      },
      {
        keywords: ["left", "right", "half", "middle", "compare", "division"],
        fromStage: "problem",
        toStage: "concept",
        progressValue: 60,
      },
      {
        keywords: ["smaller", "larger", "greater", "less", "left side", "right side", "side", "narrow", "search space"],
        fromStage: "concept",
        toStage: "reinforcement",
        progressValue: 80,
      },
      {
        keywords: ["array", "example", "test", "trace", "step", "walk through", "7", "check"],
        fromStage: "reinforcement",
        toStage: "assessment",
        progressValue: 100,
      },
    ],
  },

  // ── Two Pointers ─────────────────────────────────────────────────────────
  two_pointers: {
    prompts: {
      prerequisite:
        "Let's explore Two Pointers! Have you worked with arrays before?",
      intuition:
        "Great! Imagine you have two indices — one at the start and one at the end of an array. What problems could that help us solve?",
      problem:
        "Exactly! By moving both pointers inward based on a condition, we avoid nested loops. Can you think of a scenario where comparing elements from both ends is useful?",
      concept:
        "Nice! Two pointers let us scan from both ends simultaneously. For example, to check if a sorted array has a pair summing to a target, we compare left + right. What would you do if the sum is too small?",
      reinforcement:
        "Spot on! When would you move the left pointer versus the right pointer? What condition drives that decision?",
      assessment:
        "Let's test it! Given array [1, 3, 5, 7, 9] and target sum 10, walk me through how two pointers would find the pair.",
    },
    rules: [
      {
        keywords: ["array", "list", "collection", "elements", "index", "yes"],
        fromStage: "prerequisite",
        toStage: "intuition",
        progressValue: 20,
      },
      {
        keywords: ["pair", "sum", "match", "find", "opposite", "ends", "both", "start", "end"],
        fromStage: "intuition",
        toStage: "problem",
        progressValue: 40,
      },
      {
        keywords: ["loop", "nested", "avoid", "brute", "scan", "compare", "condition"],
        fromStage: "problem",
        toStage: "concept",
        progressValue: 60,
      },
      {
        keywords: ["move", "increment", "left", "right", "small", "increase", "decrease", "pointer"],
        fromStage: "concept",
        toStage: "reinforcement",
        progressValue: 80,
      },
      {
        keywords: ["greater", "less", "too big", "too small", "condition", "sum", "target"],
        fromStage: "reinforcement",
        toStage: "assessment",
        progressValue: 100,
      },
    ],
  },

  // ── Sliding Window ───────────────────────────────────────────────────────
  sliding_window: {
    prompts: {
      prerequisite:
        "Let's dive into Sliding Window! Are you comfortable with arrays and subarrays?",
      intuition:
        "Good! Imagine you need to find the maximum sum of any 3 consecutive elements in an array. How would you approach that without checking every possible group?",
      problem:
        "Right — checking every group is O(n×k). What if instead of recalculating the whole sum, you just adjusted it by removing one element and adding another?",
      concept:
        "That's the sliding window! You maintain a 'window' of fixed size that slides across the array. When it moves right, you subtract the leftmost and add the new rightmost. How does this improve time complexity?",
      reinforcement:
        "Exactly — from O(n×k) to O(n). Now, what happens when the window size isn't fixed? How would you decide when to shrink the window?",
      assessment:
        "Great thinking! Given array [2, 1, 5, 1, 3, 2] and window size 3, what is the maximum sum? Walk me through the sliding window steps.",
    },
    rules: [
      {
        keywords: ["array", "subarray", "yes", "contiguous", "elements", "consecutive"],
        fromStage: "prerequisite",
        toStage: "intuition",
        progressValue: 20,
      },
      {
        keywords: ["sum", "add", "total", "group", "window", "consecutive", "slide"],
        fromStage: "intuition",
        toStage: "problem",
        progressValue: 40,
      },
      {
        keywords: ["remove", "subtract", "adjust", "shift", "move", "reuse", "efficient"],
        fromStage: "problem",
        toStage: "concept",
        progressValue: 60,
      },
      {
        keywords: ["o(n)", "linear", "constant", "faster", "improve", "complexity", "time"],
        fromStage: "concept",
        toStage: "reinforcement",
        progressValue: 80,
      },
      {
        keywords: ["shrink", "expand", "variable", "condition", "grow", "dynamic", "size"],
        fromStage: "reinforcement",
        toStage: "assessment",
        progressValue: 100,
      },
    ],
  },
};

/**
 * Detects the intended topic from a user message using keyword matching.
 * Falls back to binary_search if no topic is detected.
 */
export function detectTopic(message: string): TopicKey {
  const lower = message.toLowerCase();
  if (lower.includes("two pointer") || lower.includes("2 pointer")) return "two_pointers";
  if (lower.includes("sliding window")) return "sliding_window";
  if (lower.includes("binary search")) return "binary_search";
  return "binary_search"; // default
}

/**
 * Normalizes various topic string formats to a TopicKey.
 * Handles hyphenated, spaced, or already-correct keys.
 * Returns null for free chat mode (when topic is null/undefined).
 */
export function normalizeTopicKey(topic: string | undefined | null): TopicKey | null {
  if (!topic) return null;  /**< Allow null for free chat sessions */
  const lower = topic.toLowerCase().replace(/[\s-]+/g, "_");
  if (lower.includes("two_pointer") || lower.includes("2_pointer")) return "two_pointers";
  if (lower.includes("sliding_window")) return "sliding_window";
  if (lower.includes("binary")) return "binary_search";
  return "binary_search";
}

/**
 * Retrieves or initializes a session state.
 * Default stage is "prerequisite". Topic is normalised to a TopicKey.
 * If topic is null/undefined, preserves null for free chat mode.
 */
export function getOrCreateSession(sessionId: string, topic?: string | null): SessionState {
  const existing = sessionStore.get(sessionId);
  if (existing) return existing;

  const newSession: SessionState = {
    sessionId,
    topic: normalizeTopicKey(topic),
    stage: "prerequisite",
    progress: 0,
  };
  sessionStore.set(sessionId, newSession);
  return newSession;
}

/**
 * Returns the current session state without modification.
 */
export function getSession(sessionId: string): SessionState | undefined {
  return sessionStore.get(sessionId);
}

/**
 * Evaluates user message against keyword rules and advances the stage if appropriate.
 * Returns the updated session state and whether a transition occurred.
 * Skips progression for free chat sessions (topic === null).
 */
export function evaluateAndProgress(
  sessionId: string,
  userMessage: string
): { session: SessionState; transitioned: boolean; stagePrompt: string | null } {
  const session = sessionStore.get(sessionId);
  if (!session) {
    // Should not happen if getOrCreateSession was called first
    const fallback = getOrCreateSession(sessionId);
    // Skip progression for free chat (topic === null)
    if (fallback.topic === null) {
      return { session: fallback, transitioned: false, stagePrompt: null };
    }
    const flow = TOPIC_FLOWS[fallback.topic];
    return { session: fallback, transitioned: false, stagePrompt: flow.prompts[fallback.stage] };
  }

  // Skip progression for free chat sessions
  if (session.topic === null) {
    return { session, transitioned: false, stagePrompt: null };
  }

  const topicFlow = TOPIC_FLOWS[session.topic as TopicKey];
  const normalized = userMessage.toLowerCase();
  let transitioned = false;

  // Check each rule: only apply rules that match the current stage
  for (const rule of topicFlow.rules) {
    if (session.stage !== rule.fromStage) continue;

    const matched = rule.keywords.some((kw) => normalized.includes(kw));
    if (matched) {
      session.stage = rule.toStage;
      session.progress = rule.progressValue;
      transitioned = true;
      break; // Only one transition per message
    }
  }

  sessionStore.set(sessionId, session);

  // If a transition happened, return the new stage's prompt from the topic-specific flow
  const stagePrompt = transitioned ? topicFlow.prompts[session.stage] : null;
  return { session, transitioned, stagePrompt };
}

/**
 * Returns the Socratiq prompt for the current stage (used on first message of a stage).
 * Should only be called for structured topics (topic !== null).
 */
export function getStagePrompt(stage: SessionStage, topic: TopicKey = "binary_search"): string {
  return TOPIC_FLOWS[topic].prompts[stage];
}

/**
 * Checks if this is the first message in the session (no prior interaction).
 */
export function isFirstMessage(sessionId: string, historyLength: number): boolean {
  const session = sessionStore.get(sessionId);
  return !!session && session.stage === "prerequisite" && historyLength === 0;
}

/**
 * Resets a session back to the start stage.
 */
export function resetSession(sessionId: string): void {
  sessionStore.delete(sessionId);
}
