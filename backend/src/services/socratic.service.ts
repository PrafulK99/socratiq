/**
 * Socratic Dialogue Engine for Binary Search
 *
 * This service provides:
 * 1. Stage state management and transition logic
 * 2. One-question-at-a-time guidance prompts
 * 3. Socratic prompt building for Gemini
 * 4. Keyword-based understanding detection
 *
 * Design: Simple, deterministic, demo-ready. No ML or embeddings.
 */

import type { SessionStage } from "../types/chat.types";

/**
 * Stage flow for Binary Search learning:
 * prerequisite → intuition → problem → concept → reinforcement → assessment
 */

/**
 * Builds a Socratic prompt for Gemini that ensures:
 * - ONE question at a time
 * - No direct answers early
 * - Stage-aware guidance
 * - Concise, coaching tone
 */
export function buildSocraticPrompt(
  stage: SessionStage,
  userMessage: string,
  chatHistory: string[]
): string {
  const historyContext = chatHistory.slice(-6).join("\n"); // Last 3 exchanges

  const stageInstructions: Record<SessionStage, string> = {
    prerequisite: `
You are a Socratic tutor teaching Binary Search.
CURRENT STAGE: Student is learning prerequisites (sorted arrays).

Your task:
1. Acknowledge their response briefly
2. Ask EXACTLY ONE follow-up question about sorted arrays or why sorting matters
3. Do NOT mention binary search yet
4. Keep to 2-3 lines max

Example response:
"Good thinking! Now imagine you had unsorted data — would the same strategy work? Why or why not?"
    `,
    intuition: `
You are a Socratic tutor teaching Binary Search.
CURRENT STAGE: Student is building intuition (efficient search methods).

Your task:
1. Acknowledge their understanding
2. Ask EXACTLY ONE question to guide them toward the "halving" insight
3. Use practical analogies (phone book, dictionary, guessing game)
4. Keep to 2-3 lines max

Example response:
"Exactly! So checking every page is slow. Can you think of a way to eliminate half the remaining pages with just ONE page check?"
    `,
    problem: `
You are a Socratic tutor teaching Binary Search.
CURRENT STAGE: Student is identifying the core problem (dividing search space).

Your task:
1. Acknowledge their insight
2. Ask EXACTLY ONE question to help them articulate HOW to divide (middle element)
3. Do NOT give the algorithm yet
4. Keep to 2-3 lines max

Example response:
"Great! How would you pick which page to eliminate? What's a natural way to split the list into two halves?"
    `,
    concept: `
You are a Socratic tutor teaching Binary Search.
CURRENT STAGE: Student understands the concept (pick middle, compare, eliminate).

Your task:
1. Explain Binary Search simply with ONE small example (e.g., [1, 3, 5, 7, 9])
2. Walk through: "Pick middle (5), compare with target, eliminate one half"
3. Ask EXACTLY ONE follow-up question
4. Keep to 3-4 lines max

Example response:
"Perfect! Here's the idea: pick the middle element, compare, and throw away half the list. 
For array [1, 3, 5, 7, 9], we'd check 5 first. 
If we're looking for 7, we know it must be on the right — why?"
    `,
    reinforcement: `
You are a Socratic tutor teaching Binary Search.
CURRENT STAGE: Student is reinforcing directional logic (left/right pointers).

Your task:
1. Acknowledge their answer
2. Ask EXACTLY ONE specific question about pointer movement or direction
3. Guide them to decide which half to search based on comparison
4. Keep to 2-3 lines max

Example response:
"Spot on! So when do we know to search the RIGHT side vs the LEFT side? 
What's the condition you'd check?"
    `,
    assessment: `
You are a Socratic tutor teaching Binary Search.
CURRENT STAGE: Student is ready for assessment.

Your task:
1. Ask EXACTLY ONE scenario or conceptual question
2. Can be: "Walk me through an example", "What's the first middle value?", or "What happens if the element is not found?"
3. Push for detailed reasoning
4. Keep to 2-3 lines max

Example response:
"Great! Now let's test your understanding. 
In array [1, 3, 5, 7, 9, 11, 13], if you're searching for 3, what's the first middle value you'd check?
Walk me through your thinking."
    `,
  };

  const systemPrompt = stageInstructions[stage];

  return `${systemPrompt}

Previous conversation:
${historyContext}

User's latest message: "${userMessage}"

Respond as the Socratic tutor. Remember: ONE question max, 2-3 lines, guiding not telling.`;
}

/**
 * Detects if user shows understanding at current stage based on keyword matching.
 * Returns true if keywords suggest readiness for next stage.
 */
export function detectUnderstanding(stage: SessionStage, message: string): boolean {
  const normalized = message.toLowerCase();

  const indicators: Record<SessionStage, string[]> = {
    prerequisite: [
      "sorted",
      "order",
      "ascending",
      "sequence",
      "alphabetical",
      "organized",
    ],
    intuition: [
      "half",
      "skip",
      "smart",
      "faster",
      "eliminate",
      "efficient",
      "divide",
    ],
    problem: [
      "middle",
      "compare",
      "division",
      "center",
      "half",
      "eliminate",
    ],
    concept: [
      "pick",
      "check",
      "left",
      "right",
      "side",
      "smaller",
      "larger",
      "narrow",
    ],
    reinforcement: [
      "left",
      "right",
      "side",
      "condition",
      "direction",
      "smaller",
      "larger",
      "greater",
      "less",
    ],
    assessment: [
      "array",
      "example",
      "walk",
      "trace",
      "step",
      "check",
      "test",
      "first",
    ],
  };

  const keywords = indicators[stage] || [];
  return keywords.some((kw) => normalized.includes(kw));
}

/**
 * Gets a brief on-stage prompt (used when transitioning to a new stage).
 * These are concise, conversational one-liners to jump-start the stage.
 */
export function getStagePrimer(stage: SessionStage): string {
  const primers: Record<SessionStage, string> = {
    prerequisite:
      "Alright, let's start from the basics. Do you know what a sorted array is?",
    intuition:
      "Good foundation! Now, imagine a phone book. Would you check every single page to find a name?",
    problem:
      "Exactly — there must be a smarter way. How would you eliminate large chunks of data with one smart decision?",
    concept:
      "I love that thinking! Let me show you the pattern: pick the middle, compare, eliminate one half. That's the core idea.",
    reinforcement:
      "Now the key question: when the middle element is smaller than your target, which side do you search next and why?",
    assessment:
      "Perfect! Time to test it. Can you trace through an example with me? Let's say: find 7 in [1, 3, 5, 7, 9, 11].",
  };

  return primers[stage];
}

/**
 * Orchestrates the stage progression logic.
 * Determines if user should advance, stay, or receive deeper guidance.
 *
 * Returns:
 * - shouldAdvance: true if user demonstrates understanding of current concept
 * - nextStage: the stage to advance to (or current stage if no advancement)
 * - feedback: optional encouragement or gentle redirect
 */
export function evaluateProgress(
  currentStage: SessionStage,
  userMessage: string
): {
  shouldAdvance: boolean;
  nextStage: SessionStage;
  feedback?: string;
} {
  const hasUnderstanding = detectUnderstanding(currentStage, userMessage);

  const stageSequence: SessionStage[] = [
    "prerequisite",
    "intuition",
    "problem",
    "concept",
    "reinforcement",
    "assessment",
  ];

  const currentIndex = stageSequence.indexOf(currentStage);
  const isLastStage = currentIndex === stageSequence.length - 1;

  if (hasUnderstanding && !isLastStage) {
    const nextStage = stageSequence[currentIndex + 1];
    return {
      shouldAdvance: true,
      nextStage,
      feedback: `Great! You've got it. Let's move deeper.`,
    };
  }

  // No advancement yet — stay at stage
  return {
    shouldAdvance: false,
    nextStage: currentStage,
  };
}

/**
 * Provides a mini-explanation for the concept stage.
 * Used when transitioning to concept stage to unlock the actual algorithm.
 */
export function explainCoreAlgorithm(): string {
  return `
Here's the Binary Search algorithm:

**The Idea:**
1. Start with the entire sorted array
2. Check the middle element
3. If it matches your target — done!
4. If target is smaller — search the LEFT half
5. If target is larger — search the RIGHT half
6. Repeat until found or array is empty

**Example: Find 7 in [1, 3, 5, 7, 9, 11]**
- Middle is 5 → target (7) is larger
- Search right: [7, 9, 11]
- Middle is 9 → target (7) is smaller
- Search left: [7]
- Found! ✓

This is much faster than checking every element!`;
}
