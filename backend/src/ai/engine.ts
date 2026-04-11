/**
 * Socratiq AI Engine Core
 * Orchestrates prompt logic, evaluation, weakness detection, and the LLM API call.
 */
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateSocraticPrompt } from "./prompt";
import { evaluateAnswer, getHintLevel } from "./evaluator";
import { detectWeakness } from "./weakness";
import { getLearningMaterial } from "./learningMaterial";

const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T> =>
  Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("TIMEOUT")), ms))
  ]);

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
async function callGemini(prompt: string, demoMode?: boolean): Promise<string> {
  if (!apiKey) {
    console.error("Missing GEMINI_API_KEY");
    throw new Error("Missing GEMINI_API_KEY");
  }

  try {
    const config = demoMode ? { temperature: 0.0, maxOutputTokens: 100, topK: 1 } : undefined;
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash", generationConfig: config });
    const result = await model.generateContent(prompt);
    
    const text = result.response.text();
    return cleanSocraticResponse(text.trim());
  } catch (error) {
    console.error("Gemini ERROR:", error);
    throw error;
  }
}

function detectIntent(input: string): "learn" | "answer" {
  const lower = input.toLowerCase();

  if (
    lower.includes("learn") ||
    lower.includes("what is") ||
    lower.includes("explain") ||
    lower.includes("help me")
  ) {
    return "learn";
  }

  return "answer";
}

/**
 * Extracts the topic from the question string for learning material lookup.
 * Checks against known topic keywords.
 */
function extractTopicFromQuestion(question: string): string | undefined {
  const lower = question.toLowerCase();
  const knownTopics = ["binary search", "merge sort", "percentages", "time and work"];
  return knownTopics.find((t) => lower.includes(t));
}

export async function generateAIResponse(input: {
  question: string;
  userAnswer: string;
  isCorrect: boolean;
  attempts: number;
  difficulty: "easy" | "medium" | "hard";
  mistakes: string[];
  demoMode?: boolean;
}): Promise<{
  message: string;
  nextDifficulty: string;
  hintLevel: number;
  weaknesses: string[];
}> {
  const intent = detectIntent(input.userAnswer);

  // --- Learning Material Layer ---
  // When user intent is "learn", provide explanation + video + Socratic opener
  // before entering the normal stage-based questioning flow.
  if (intent === "learn") {
    const topic = extractTopicFromQuestion(input.question);
    const { message } = getLearningMaterial(topic);

    return {
      message,
      nextDifficulty: "easy",
      hintLevel: 0,
      weaknesses: [],
    };
  }

  // 1. Get current hint level based on current failed attempts
  let hintLevel = getHintLevel(input.attempts) as 0 | 1 | 2 | 3;
  if (input.demoMode) {
    hintLevel = Math.min(hintLevel, 1) as 0 | 1 | 2 | 3;
  }
  
  // 2. Evaluate how to update the stage and identify the required action
  const evaluation = evaluateAnswer({
    isCorrect: input.isCorrect,
    attempts: input.attempts,
    currentDifficulty: input.difficulty
  });
  
  // 3. Detect known programmatic weaknesses from strings
  const weaknesses = detectWeakness({ mistakes: input.mistakes });
  
  let message = "";

  try {
    if (input.isCorrect) {
      // Reset hintLevel naturally since they got it correct
      hintLevel = 0;

      // DO NOT return static message. Generate a new Socratic prompt for next-level thinking
      const correctPrompt = `You are a DSA tutor coaching Binary Search.
The student just provided a CORRECT answer.
Acknowledge it briefly with a coaching tone (e.g., "Nice -- that's a solid approach.").
Immediately ask a NEXT-level thinking question to keep the Socratic flow going. For example, ask how their logic behaves with duplicates, or if the array is rotated, or about time complexity.
Do NOT reveal answers to the new question. Keep it to 2-3 lines max.

Context:
- Problem: ${input.question}
- Student's Answer: ${input.userAnswer}`;
      
      console.log("FINAL PROMPT (CORRECT SCENARIO):", correctPrompt);
      message = await withTimeout(callGemini(correctPrompt, input.demoMode), 3500);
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
      message = await withTimeout(callGemini(prompt, input.demoMode), 3500);
    }
    
    // Validate output
    if (!message || message.trim().length === 0 || !message.includes("?")) {
      throw new Error("INVALID_RESPONSE");
    }
  } catch (error) {
    console.error("AI Generation Error or Timeout:", error);
    
    // SMART FALLBACK LOGIC
    const qLower = input.question.toLowerCase();
    if (qLower.includes("first occurrence")) {
      message = "Nice start -- checking for a match makes sense.\nBut if the target appears multiple times, could stopping immediately miss something?\nHow would you adjust your approach to always find the first occurrence?";
    } else {
      message = "You're on the right track.\nThink about how your current condition behaves in edge cases.\nWhat could you refine?";
    }
  }
  
  // 6. Return robust state mapping for the frontend interface
  return {
    message,
    nextDifficulty: evaluation.nextDifficulty,
    hintLevel,
    weaknesses
  };
}
