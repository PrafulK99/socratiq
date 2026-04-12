/**
 * Socratiq Socratiq Dialogue Engine
 *
 * This service provides:
 * 1. Stage state management and transition logic
 * 2. One-question-at-a-time guidance prompts
 * 3. Socratiq prompt building for Gemini
 * 4. Keyword-based understanding detection
 *
 * Supports multiple topics: binary_search, two_pointers, sliding_window.
 * Design: Simple, deterministic, demo-ready. No ML or embeddings.
 */

import type { SessionStage } from "../types/chat.types";
import type { TopicKey } from "./session.service";

/**
 * Stage flow for each topic:
 * prerequisite → intuition → problem → concept → reinforcement → assessment
 */

/** Human-readable topic labels for prompt generation */
const TOPIC_LABELS: Record<TopicKey, string> = {
  binary_search: "Binary Search",
  two_pointers: "Two Pointers",
  sliding_window: "Sliding Window",
};

/**
 * Per-topic stage instructions for Gemini prompts.
 * Each topic has its own pedagogical approach per stage.
 */
const STAGE_INSTRUCTIONS: Record<TopicKey, Record<SessionStage, string>> = {
  // ── Binary Search ────────────────────────────────────────────────────────
  binary_search: {
    prerequisite: `
You are a Socratiq tutor teaching Binary Search.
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
You are a Socratiq tutor teaching Binary Search.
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
You are a Socratiq tutor teaching Binary Search.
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
You are a Socratiq tutor teaching Binary Search.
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
You are a Socratiq tutor teaching Binary Search.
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
You are a Socratiq tutor teaching Binary Search.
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
  },

  // ── Two Pointers ─────────────────────────────────────────────────────────
  two_pointers: {
    prerequisite: `
You are a Socratiq tutor teaching the Two Pointers technique.
CURRENT STAGE: Student is verifying prerequisites (basic array knowledge).

Your task:
1. Acknowledge their response briefly
2. Ask EXACTLY ONE follow-up about arrays, indices, or iterating through collections
3. Keep it encouraging and concise
4. Keep to 2-3 lines max
    `,
    intuition: `
You are a Socratiq tutor teaching the Two Pointers technique.
CURRENT STAGE: Student is building intuition (scanning from both ends).

Your task:
1. Acknowledge their understanding
2. Ask EXACTLY ONE question about what problems could benefit from two simultaneous positions
3. Use a practical analogy (two people searching a hallway from opposite ends)
4. Keep to 2-3 lines max
    `,
    problem: `
You are a Socratiq tutor teaching the Two Pointers technique.
CURRENT STAGE: Student is identifying the core advantage (avoiding nested loops).

Your task:
1. Acknowledge their insight
2. Ask EXACTLY ONE question about how two pointers reduce time complexity vs brute force
3. Do NOT give the full algorithm
4. Keep to 2-3 lines max
    `,
    concept: `
You are a Socratiq tutor teaching the Two Pointers technique.
CURRENT STAGE: Student is understanding the core concept (move pointers based on conditions).

Your task:
1. Use ONE small example, e.g., "find a pair in [1,3,5,7,9] that sums to 10"
2. Walk through: left=1, right=9, sum=10 → found!
3. Ask EXACTLY ONE follow-up question
4. Keep to 3-4 lines max
    `,
    reinforcement: `
You are a Socratiq tutor teaching the Two Pointers technique.
CURRENT STAGE: Student is reinforcing pointer movement logic.

Your task:
1. Acknowledge their answer
2. Ask EXACTLY ONE specific question about when to move left vs right pointer
3. Keep to 2-3 lines max
    `,
    assessment: `
You are a Socratiq tutor teaching the Two Pointers technique.
CURRENT STAGE: Student is ready for assessment.

Your task:
1. Ask EXACTLY ONE walkthrough question, e.g., "trace through [1,2,3,5,8] with target 10"
2. Push for step-by-step reasoning
3. Keep to 2-3 lines max
    `,
  },

  // ── Sliding Window ───────────────────────────────────────────────────────
  sliding_window: {
    prerequisite: `
You are a Socratiq tutor teaching the Sliding Window technique.
CURRENT STAGE: Student is verifying prerequisites (arrays and subarrays).

Your task:
1. Acknowledge their response briefly
2. Ask EXACTLY ONE follow-up about subarrays or contiguous elements
3. Keep to 2-3 lines max
    `,
    intuition: `
You are a Socratiq tutor teaching the Sliding Window technique.
CURRENT STAGE: Student is building intuition (efficient subarray processing).

Your task:
1. Acknowledge their understanding
2. Ask EXACTLY ONE question to guide them toward the "reuse previous computation" insight
3. Use a practical analogy (moving a frame across a photo strip)
4. Keep to 2-3 lines max
    `,
    problem: `
You are a Socratiq tutor teaching the Sliding Window technique.
CURRENT STAGE: Student is identifying the inefficiency of brute force.

Your task:
1. Acknowledge their insight
2. Ask EXACTLY ONE question about how subtracting the outgoing element and adding the incoming element avoids recomputation
3. Do NOT give the full algorithm
4. Keep to 2-3 lines max
    `,
    concept: `
You are a Socratiq tutor teaching the Sliding Window technique.
CURRENT STAGE: Student understands the sliding window concept.

Your task:
1. Use ONE small example, e.g., "max sum of 3 consecutive elements in [2,1,5,1,3,2]"
2. Walk through: window [2,1,5]=8 → slide → [1,5,1]=7 → ...
3. Ask EXACTLY ONE follow-up question
4. Keep to 3-4 lines max
    `,
    reinforcement: `
You are a Socratiq tutor teaching the Sliding Window technique.
CURRENT STAGE: Student is reinforcing variable-size window logic.

Your task:
1. Acknowledge their answer
2. Ask EXACTLY ONE question about when to expand vs shrink the window
3. Keep to 2-3 lines max
    `,
    assessment: `
You are a Socratiq tutor teaching the Sliding Window technique.
CURRENT STAGE: Student is ready for assessment.

Your task:
1. Ask EXACTLY ONE walkthrough question with a small array
2. Push for step-by-step reasoning about window movement
3. Keep to 2-3 lines max
    `,
  },
};

/**
 * Builds a Socratiq prompt for Gemini that ensures:
 * - ONE question at a time
 * - No direct answers early
 * - Stage-aware and topic-aware guidance
 * - Concise, coaching tone
 */
export function buildSocratiqPrompt(
  stage: SessionStage,
  userMessage: string,
  chatHistory: string[],
  topic: TopicKey = "binary_search"
): string {
  const historyContext = chatHistory.slice(-6).join("\n"); // Last 3 exchanges
  const topicLabel = TOPIC_LABELS[topic];

  const systemPrompt = STAGE_INSTRUCTIONS[topic][stage];

  return `${systemPrompt}

Topic: ${topicLabel}

Previous conversation:
${historyContext}

User's latest message: "${userMessage}"

Respond as the Socratiq tutor. Remember: ONE question max, 2-3 lines, guiding not telling.`;
}

/**
 * Per-topic understanding indicators.
 * Keywords that suggest a student understands the current stage's concept.
 */
const UNDERSTANDING_INDICATORS: Record<TopicKey, Record<SessionStage, string[]>> = {
  binary_search: {
    prerequisite: ["sorted", "order", "ascending", "sequence", "alphabetical", "organized"],
    intuition: ["half", "skip", "smart", "faster", "eliminate", "efficient", "divide"],
    problem: ["middle", "compare", "division", "center", "half", "eliminate"],
    concept: ["pick", "check", "left", "right", "side", "smaller", "larger", "narrow"],
    reinforcement: ["left", "right", "side", "condition", "direction", "smaller", "larger", "greater", "less"],
    assessment: ["array", "example", "walk", "trace", "step", "check", "test", "first"],
  },
  two_pointers: {
    prerequisite: ["array", "list", "elements", "index", "collection", "yes"],
    intuition: ["pair", "sum", "ends", "opposite", "both", "start", "end", "match"],
    problem: ["loop", "nested", "brute", "avoid", "scan", "compare", "condition"],
    concept: ["move", "pointer", "left", "right", "increment", "increase", "decrease"],
    reinforcement: ["greater", "less", "too big", "too small", "condition", "sum", "target"],
    assessment: ["trace", "walk", "step", "example", "pair", "found"],
  },
  sliding_window: {
    prerequisite: ["array", "subarray", "contiguous", "consecutive", "elements", "yes"],
    intuition: ["sum", "add", "total", "group", "window", "consecutive", "slide"],
    problem: ["remove", "subtract", "adjust", "shift", "move", "reuse", "efficient"],
    concept: ["o(n)", "linear", "constant", "faster", "improve", "complexity", "time"],
    reinforcement: ["shrink", "expand", "variable", "condition", "grow", "dynamic", "size"],
    assessment: ["trace", "walk", "step", "example", "max", "window"],
  },
};

export function detectUnderstanding(stage: SessionStage, message: string, topic: TopicKey = "binary_search"): boolean {
  const normalized = message.toLowerCase();
  const keywords = UNDERSTANDING_INDICATORS[topic][stage] || [];
  return keywords.some((kw) => normalized.includes(kw));
}

/**
 * Per-topic stage primers — concise one-liners to start each stage.
 */
const STAGE_PRIMERS: Record<TopicKey, Record<SessionStage, string>> = {
  binary_search: {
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
  },
  two_pointers: {
    prerequisite:
      "Let's start! Are you familiar with arrays and how we access elements by index?",
    intuition:
      "Nice! Now imagine placing one finger at the start and another at the end of a list. What could we figure out?",
    problem:
      "Right — two simultaneous positions let us avoid checking every pair. How does that save time?",
    concept:
      "Here's the magic: compare values at both pointers, then move the appropriate one inward. Simple and powerful!",
    reinforcement:
      "Key decision point: when do you move the left pointer versus the right one?",
    assessment:
      "Let's test it! In [1, 3, 5, 7, 9], find a pair that sums to 10. Walk me through it.",
  },
  sliding_window: {
    prerequisite:
      "Let's get started! Do you know what a subarray is — a contiguous chunk of an array?",
    intuition:
      "Great! Now, if you needed the max sum of 3 consecutive elements, how would you avoid recalculating everything?",
    problem:
      "Exactly — brute force recalculates too much. What if you could reuse the previous sum and just swap one element?",
    concept:
      "That's the sliding window! Slide a fixed-size frame across the array: subtract the outgoing element, add the incoming one.",
    reinforcement:
      "Now, what if the window size isn't fixed? When would you expand it, and when would you shrink it?",
    assessment:
      "Let's test it! Given [2, 1, 5, 1, 3, 2] with window size 3, what's the max sum? Trace the steps.",
  },
};

export function getStagePrimer(stage: SessionStage, topic: TopicKey = "binary_search"): string {
  return STAGE_PRIMERS[topic][stage];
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
  userMessage: string,
  topic: TopicKey = "binary_search"
): {
  shouldAdvance: boolean;
  nextStage: SessionStage;
  feedback?: string;
} {
  const hasUnderstanding = detectUnderstanding(currentStage, userMessage, topic);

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
