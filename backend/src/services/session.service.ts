/**
 * Session State Manager
 * Manages Socratic learning session progression using rule-based keyword matching.
 * Each session tracks its current stage and progress through a guided learning flow.
 *
 * Stage flow: prerequisite → intuition → problem → concept → reinforcement → assessment
 * Transitions are driven by keyword detection in user messages (no ML).
 * Tailored for Binary Search learning.
 */

import type { SessionStage } from "../types/chat.types";

export interface SessionState {
  sessionId: string;
  topic: string;
  stage: SessionStage;
  progress: number; // 0-100, incremented as stages advance
}

// In-memory store keyed by sessionId. Lightweight — no DB needed for session stage.
const sessionStore = new Map<string, SessionState>();

/**
 * Stage-specific Socratic prompts for Binary Search learning.
 * Each prompt is a guiding question that leads the student through the learning journey.
 */
const STAGE_PROMPTS: Record<SessionStage, string> = {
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
};

/**
 * Keyword rules that trigger stage transitions.
 * Detects when student demonstrates understanding and progresses to next stage.
 */
const TRANSITION_RULES: { keywords: string[]; fromStage: SessionStage; toStage: SessionStage; progressValue: number }[] = [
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
    keywords: ["left", "right", "half", "middle", "compare", "division", "compare"],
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
];

/**
 * Retrieves or initializes a session state.
 * Default stage is "prerequisite" for Binary Search learning flow.
 */
export function getOrCreateSession(sessionId: string, topic?: string): SessionState {
  const existing = sessionStore.get(sessionId);
  if (existing) return existing;

  const newSession: SessionState = {
    sessionId,
    topic: topic || "binary-search",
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
 */
export function evaluateAndProgress(
  sessionId: string,
  userMessage: string
): { session: SessionState; transitioned: boolean; stagePrompt: string | null } {
  const session = sessionStore.get(sessionId);
  if (!session) {
    // Should not happen if getOrCreateSession was called first
    const fallback = getOrCreateSession(sessionId);
    return { session: fallback, transitioned: false, stagePrompt: STAGE_PROMPTS[fallback.stage] };
  }

  const normalized = userMessage.toLowerCase();
  let transitioned = false;

  // Check each rule: only apply rules that match the current stage
  for (const rule of TRANSITION_RULES) {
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

  // If a transition happened, return the new stage's prompt
  const stagePrompt = transitioned ? STAGE_PROMPTS[session.stage] : null;
  return { session, transitioned, stagePrompt };
}

/**
 * Returns the Socratic prompt for the current stage (used on first message of a stage).
 */
export function getStagePrompt(stage: SessionStage): string {
  return STAGE_PROMPTS[stage];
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
