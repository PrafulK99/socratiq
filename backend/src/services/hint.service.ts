/**
 * Socratic Practice Coach - Hint Service
 *
 * Provides level-based Socratic hints without giving direct answers.
 * Follows the principle: guide students through structured questions
 * rather than providing solutions.
 *
 * Hint progression:
 * Level 0: Clarify problem understanding
 * Level 1-2: Guide toward approach
 * Level 3+: Suggest implementation techniques
 */

import type { HintRequest, HintResponse } from "../types/assessment.types";

/**
 * Topic-specific hint progressions
 * Each progression guides without giving answers
 */
const HINT_PROGRESSIONS: Record<string, string[][]> = {
  // Binary Search hints
  "binary-search": [
    [
      // Level 0: Understanding
      "What do you notice about the input array? Is it ordered in any way?",
      "Understanding the structure of your input is the first step.",
    ],
    [
      // Level 1: Approach
      "If you need to find something in a sorted list, why would checking every element be inefficient?",
      "Think about how you'd search in a dictionary or phone book.",
    ],
    [
      // Level 2: Strategy
      "What if you could eliminate half the remaining elements with just one comparison?",
      "Where would you look first—at the beginning, middle, or end?",
    ],
    [
      // Level 3: Direction
      "After comparing your target with the middle element, which half do you need to focus on next?",
      "How does this repetition help you converge to the answer?",
    ],
    [
      // Level 4: Refinement
      "What conditions determine when you should stop searching?",
      "How do your start and end pointers change in each iteration?",
    ],
  ],

  // Palindrome check hints
  "palindrome-check": [
    [
      // Level 0: Understanding
      "What is a palindrome? Can you think of some examples?",
      "A palindrome reads the same forwards and backwards.",
    ],
    [
      // Level 1: Approach
      "How could you compare characters in the string? Which ones should you compare?",
      "Think about comparing characters from different ends of the string.",
    ],
    [
      // Level 2: Strategy
      "Do you need to check every single character pair, or can you stop early?",
      "What would make you conclude it's NOT a palindrome?",
    ],
    [
      // Level 3: Direction
      "As you move inward from both ends, what pattern should match?",
      "When should you stop comparing and declare it a palindrome?",
    ],
    [
      // Level 4: Refinement
      "Are there edge cases like single characters or two-character strings?",
      "How does your solution handle them?",
    ],
  ],

  // Fibonacci hints
  fibonacci: [
    [
      // Level 0: Understanding
      "What is the Fibonacci sequence? What's the pattern?",
      "Each number is the sum of the two preceding ones.",
    ],
    [
      // Level 1: Approach
      "How could you generate the nth Fibonacci number? Do you need to compute all previous numbers?",
      "Think about what values you truly need to remember.",
    ],
    [
      // Level 2: Strategy
      "If you compute fib(n) = fib(n-1) + fib(n-2), are you recalculating the same values?",
      "What if you saved previously computed values?",
    ],
    [
      // Level 3: Direction
      "Could you build up from fib(1) and fib(2) instead of breaking down?",
      "What variables would you need to track in a loop?",
    ],
    [
      // Level 4: Refinement
      "What's the base case for your recursion or loop?",
      "How do you handle n = 1 or n = 2?",
    ],
  ],

  // String reversal hints
  "reverse-string": [
    [
      // Level 0: Understanding
      "What does it mean to reverse a string? Show me with an example.",
      "Each character should be in opposite order from the original.",
    ],
    [
      // Level 1: Approach
      "How would you access characters in a string? From which end should you start?",
      "Think about the first and last characters swapping places.",
    ],
    [
      // Level 2: Strategy
      "Do you need to build a new string, or can you modify the existing one (if applicable)?",
      "Which characters do you need to rearrange?",
    ],
    [
      // Level 3: Direction
      "Can you use two pointers—one at the start and one at the end?",
      "What happens as they move toward the center?",
    ],
    [
      // Level 4: Refinement
      "When should you stop swapping characters?",
      "What's the midpoint condition for a string of length n?",
    ],
  ],

  // Default hints for unknown problems
  default: [
    [
      "Take a moment to understand what the problem is asking.",
      "What inputs do you have and what should the output be?",
    ],
    [
      "Can you break the problem into smaller parts?",
      "What's the simplest version of this problem you could solve?",
    ],
    [
      "What data structures or techniques have you studied that might apply here?",
      "Which one seems most relevant to this problem?",
    ],
    [
      "Can you trace through a small example step-by-step?",
      "What pattern do you notice?",
    ],
    [
      "Are there edge cases or special conditions you should handle?",
      "How would your solution change for them?",
    ],
  ],
};

/**
 * Get Socratic hints for a problem
 * Returns progressive, structured guidance without direct answers
 */
export function getHint(request: HintRequest): HintResponse {
  const { problemId, hintLevel } = request;

  // Get hint progression for this problem
  const progressions = HINT_PROGRESSIONS[problemId] || HINT_PROGRESSIONS.default;

  // Cap hintLevel to available progressions
  const levelIndex = Math.min(hintLevel, progressions.length - 1);
  const [mainHint, followUp] = progressions[levelIndex];

  // Build the guidance message
  const isFirstHint = hintLevel === 0;
  const isMaxHints = levelIndex === progressions.length - 1;

  let guidance = "";
  if (isFirstHint) {
    guidance = "Start by understanding the problem carefully.";
  } else if (isMaxHints) {
    guidance = "You're on the right track. Keep experimenting and testing your assumptions.";
  } else {
    guidance = `You're at hint level ${hintLevel + 1}. Take your time to think through this.`;
  }

  return {
    hint: mainHint,
    hintLevel: levelIndex,
    guidance,
    nextQuestion: followUp,
  };
}

/**
 * Analyze submitted code for basic patterns
 * Returns a Socratic question rather than pointing out mistakes directly
 */
export function analyzeCodeForHints(code: string, problemId: string): string {
  // Check for common anti-patterns without direct criticism
  const checks: Record<string, boolean> = {
    hasLoop: /for|while|do/.test(code),
    hasConditional: /if|else|switch/.test(code),
    hasRecursion: /function.*?{[\s\S]*?return.*?\(/.test(code),
    hasComments: /\/\/|\/\*/.test(code),
  };

  // Problem-specific pattern detection
  if (problemId === "binary-search") {
    const hasPointers = /left|right|start|end|low|high/.test(code);
    const hasMid = /mid|middle/.test(code);

    if (!hasPointers) {
      return "Have you considered using pointers to track the search boundaries?";
    }
    if (!hasMid) {
      return "How are you selecting which element to compare against? What's your strategy?";
    }
  }

  if (problemId === "palindrome-check") {
    const hasStringComparison = /\[|chars|charCodeAt/.test(code);
    if (!hasStringComparison) {
      return "Are you comparing characters? How do you access specific characters in the string?";
    }
  }

  if (problemId === "reverse-string") {
    const hasBuiltIn = /reverse|reverse\(\)/.test(code);
    if (hasBuiltIn) {
      return "You found a shortcut! Can you solve it without using the built-in reverse method? What would that look like?";
    }
  }

  // Generic fallback
  return "What part of the solution are you unsure about? Let's focus on that.";
}

/**
 * Build a Socratic response to student code submission
 * Detects issues and asks questions rather than stating problems
 */
export function generateSocraticFeedback(
  code: string,
  problemId: string,
  hintLevel: number
): {
  feedback: string;
  suggestion: string;
} {
  const codeHint = analyzeCodeForHints(code, problemId);

  let suggestion = "";
  if (hintLevel < 3) {
    suggestion =
      "Try a different approach. Review the hints we've discussed so far.";
  } else {
    suggestion =
      "You're close! Test your logic with the provided examples and see where it diverges.";
  }

  return {
    feedback: codeHint,
    suggestion,
  };
}
