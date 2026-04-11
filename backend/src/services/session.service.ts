/**
 * Session State Manager
 * Manages Socratic learning session progression using rule-based keyword matching.
 * Each session tracks its current stage and progress through a guided learning flow.
 *
 * Stage flow: start → concept → implementation → edge
 * Transitions are driven by keyword detection in user messages (no ML).
 */

export type SessionStage = "start" | "prerequisite" | "concept" | "implementation" | "edge";

export interface SessionState {
  sessionId: string;
  topic: string;
  stage: SessionStage;
  progress: number; // 0-100, incremented as stages advance
}

// In-memory store keyed by sessionId. Lightweight — no DB needed for session stage.
const sessionStore = new Map<string, SessionState>();

/**
 * Stage-specific Socratic prompts.
 * These are the guided questions returned at each stage before Gemini is invoked.
 */
const STAGE_PROMPTS: Record<SessionStage, string> = {
  start:
    "Let's build this step by step. What property must the array have for binary search to work?",
  prerequisite:
    "Good — the array needs to be sorted. Now, why does that matter for how we search?",
  concept:
    "Good. Now think about this — how do we reduce the search space at each step?",
  implementation:
    "Nice. Now how do you update your low and high pointers?",
  edge:
    "What happens if there are duplicate elements? How would you find the first occurrence?",
};

/**
 * Keyword rules that trigger stage transitions.
 * Each entry maps a set of keywords → the stage the user has just demonstrated understanding of.
 * The transition target is the NEXT stage after the demonstrated one.
 */
const TRANSITION_RULES: { keywords: string[]; fromStage: SessionStage; toStage: SessionStage; progressValue: number }[] = [
  {
    keywords: ["sorted", "sort", "order", "ordered", "ascending", "descending"],
    fromStage: "start",
    toStage: "concept",
    progressValue: 25,
  },
  {
    keywords: ["mid", "middle", "half", "halve", "divide", "split", "binary"],
    fromStage: "concept",
    toStage: "implementation",
    progressValue: 50,
  },
  {
    keywords: ["low", "high", "left", "right", "pointer", "pointers", "lo", "hi", "start", "end", "bound"],
    fromStage: "implementation",
    toStage: "edge",
    progressValue: 75,
  },
  {
    keywords: ["duplicate", "duplicates", "first", "last", "occurrence", "leftmost", "rightmost"],
    fromStage: "edge",
    toStage: "edge", // stays at edge — final stage
    progressValue: 100,
  },
];

/**
 * Retrieves or initializes a session state.
 */
export function getOrCreateSession(sessionId: string, topic?: string): SessionState {
  const existing = sessionStore.get(sessionId);
  if (existing) return existing;

  const newSession: SessionState = {
    sessionId,
    topic: topic || "binary-search",
    stage: "start",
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
  return !!session && session.stage === "start" && historyLength === 0;
}

/**
 * Resets a session back to the start stage.
 */
export function resetSession(sessionId: string): void {
  sessionStore.delete(sessionId);
}
