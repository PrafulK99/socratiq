/**
 * Socratiq AI Engine Core
 * Orchestrates prompt logic, evaluation, weakness detection, and the LLM API call.
 */
import { generateSocraticPrompt } from "./prompt";
import { evaluateAnswer, getHintLevel } from "./evaluator";
import { detectWeakness } from "./weakness";

/**
 * MVP Gemini Call Mock
 * In production, you would swap this out for `gemini.service.ts`
 */
async function callGemini(prompt: string): Promise<string> {
  return `Response for: ${prompt}`;
}

export async function generateAIResponse(input: {
  question: string;
  userAnswer: string;
  isCorrect: boolean;
  attempts: number;
  difficulty: "easy" | "medium" | "hard";
  mistakes: string[];
}): Promise<{
  message: string;
  nextDifficulty: string;
  hintLevel: number;
  weaknesses: string[];
}> {
  // 1. Get current hint level based on current failed attempts
  const hintLevel = getHintLevel(input.attempts);
  
  // 2. Evaluate how to update the stage and identify the required action
  const evaluation = evaluateAnswer({
    isCorrect: input.isCorrect,
    attempts: input.attempts,
    currentDifficulty: input.difficulty
  });
  
  // 3. Detect known programmatic weaknesses from strings
  const weaknesses = detectWeakness({ mistakes: input.mistakes });
  
  let message = "";

  if (input.isCorrect) {
    // If it's correct, we encourage and progress
    message = "Great work! Your answer is correct. Let's move on to the next scenario.";
  } else {
    // 4. Generate the prompt with strict bounds for Socratic communication
    const prompt = generateSocraticPrompt({
      question: input.question,
      userAnswer: input.userAnswer,
      difficulty: input.difficulty,
      hintLevel: hintLevel,
      previousMistakes: input.mistakes
    });
    
    // 5. Get AI guidance
    console.log("FINAL PROMPT:", prompt);
    message = await callGemini(prompt);
  }
  
  // 6. Return robust state mapping for the frontend interface
  return {
    message,
    nextDifficulty: evaluation.nextDifficulty,
    hintLevel,
    weaknesses
  };
}
