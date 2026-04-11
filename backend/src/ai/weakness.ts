/**
 * Heuristic-based weakness detector to find patterns in repetitive student mistakes.
 */
export function detectWeakness(input: {
  mistakes: string[];
}): string[] {
  const weaknesses: Set<string> = new Set();
  
  for (const mistake of input.mistakes) {
    const lowerMistake = mistake.toLowerCase();
    
    if (lowerMistake.includes("edge case")) {
      weaknesses.add("Struggles with edge cases");
    }
    
    if (lowerMistake.includes("off by one") || lowerMistake.includes("off-by-one")) {
      weaknesses.add("Off-by-one errors");
    }
    
    if (lowerMistake.includes("wrong condition") || lowerMistake.includes("infinite loop") || lowerMistake.includes("bounds")) {
      weaknesses.add("Binary search condition confusion");
    }
  }
  
  return Array.from(weaknesses);
}
