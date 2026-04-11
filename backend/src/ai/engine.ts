/**
 * Socratiq AI Engine Core
 * Orchestrates prompt logic, evaluation, weakness detection, and the LLM API call.
 */
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateSocraticPrompt } from "./prompt";
import { evaluateAnswer, getHintLevel } from "./evaluator";
import { detectWeakness } from "./weakness";

const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

/**
 * Cleans the LLM output to strictly enforce Socratic constraints
 */
function cleanSocraticResponse(response: string): string {
  // 1. Trim whitespace and remove wrapper quotes
  let cleaned = response.trim().replace(/^["']|["']$/g, '').trim();

  // 2. Remove common AI "helpful" prefix phrases
  const badPrefixes = ["Here is", "Here's", "The answer is", "Sure", "Absolutely", "Of course"];
  const regex = new RegExp(`^(${badPrefixes.join('|')})`, 'gi');
  cleaned = cleaned.replace(regex, '').trim();

  // 3. Keep to 3-4 lines maximum
  const lines = cleaned.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  cleaned = lines.slice(0, 4).join('\n');

  // 4. Enforce Socratic questioning (must have a question mark)
  if (!cleaned.includes('?')) {
    cleaned += "\nHow would you adjust your approach based on this?";
  }

  return cleaned;
}

/**
 * Calls Gemini and sanitizes output
 */
async function callGemini(prompt: string): Promise<string> {
  console.log("GEMINI_API_KEY:", process.env.GEMINI_API_KEY);

  if (!apiKey) {
    console.error("Missing GEMINI_API_KEY");
    throw new Error("Missing GEMINI_API_KEY");
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    
    console.log("Gemini RAW response:", result);
    
    const text = result.response.text();
    return cleanSocraticResponse(text.trim());
  } catch (error) {
    console.error("Gemini ERROR:", error);
    throw error;
  }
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
