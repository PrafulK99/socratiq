/**
 * Adaptive Evaluator logic for managing difficulty, progression, and learning gating.
 */

export function evaluateAnswer(input: {
  isCorrect: boolean;
  attempts: number;
  currentDifficulty: "easy" | "medium" | "hard";
}): {
  nextDifficulty: "easy" | "medium" | "hard";
  action: "advance" | "hint" | "simplify";
} {
  if (input.isCorrect) {
    // Advance user to the next difficulty level if correct
    let nextDiff = input.currentDifficulty;
    if (input.currentDifficulty === "easy") nextDiff = "medium";
    else if (input.currentDifficulty === "medium") nextDiff = "hard";
    
    return { nextDifficulty: nextDiff, action: "advance" };
  } else {
    // If incorrect, guide them using hints or simplify the concepts
    const action = input.attempts >= 2 ? "simplify" : "hint";
    return { nextDifficulty: input.currentDifficulty, action };
  }
}

/**
 * Derives the appropriate hint level from failed attempts.
 */
export function getHintLevel(attempts: number): 0 | 1 | 2 | 3 {
  if (attempts === 0) return 0;
  if (attempts === 1) return 1;
  if (attempts === 2) return 2;
  return 3;
}

/**
 * Checks if the student has reached sufficient mastery.
 * Criteria: >= 70% accuracy AND at least 3 correctly answered questions
 */
export function checkMastery(stats: {
  correctAnswers: number;
  totalAttempts: number;
}): boolean {
  if (stats.totalAttempts === 0) return false;
  
  const accuracy = stats.correctAnswers / stats.totalAttempts;
  return accuracy >= 0.7 && stats.correctAnswers >= 3;
}
