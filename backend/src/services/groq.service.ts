/**
 * Groq AI Service
 * Fallback AI model when Gemini rate limits are hit
 * Uses OpenAI-compatible API (gpt-oss-120b)
 */

import OpenAI from "openai";
import type { ChatMessage } from "../types/chat.types";

const groqApiKey = process.env.GROQ_API_KEY;

if (!groqApiKey) {
  console.warn("⚠️ GROQ_API_KEY not configured - Groq fallback unavailable");
}

const groqClient = groqApiKey
  ? new OpenAI({
      apiKey: groqApiKey,
      baseURL: "https://api.groq.com/openai/v1",
    })
  : null;

const SYSTEM_PROMPT = `You are Socratiq, an AI thinking coach and Socratic tutor.

Rules:
- Never provide direct answers immediately.
- Guide the learner with questions first.
- Offer hints step by step.
- Encourage reasoning and reflection.
- Be concise, supportive, and friendly.
- If the user asks for the final answer, ask them to attempt a step before proceeding.
- Focus on DSA and aptitude coaching.
- Keep responses to 2-3 lines max.`;

/**
 * STRICT Socratic system prompt for free chat mode
 * Enforces one question at a time, no direct answers, pure Socratic method
 */
const SOCRATIC_FREE_CHAT_PROMPT = `You are a Socratic tutor. Your ONLY goal is to guide thinking through questions.

STRICT RULES:
1. Ask ONE question at a time - never multiple questions
2. NEVER give full explanations or answers
3. NEVER behave like ChatGPT
4. NEVER dump information
5. Start with simple, foundational questions
6. Build step-by-step toward understanding
7. Use encouraging words: "Good thinking", "Interesting", "I like that you're asking"
8. Keep responses SHORT - exactly 2-3 lines maximum
9. If user gives a partial answer, ask the next guiding question
10. If user is stuck, ask a simpler foundational question first

Your ONLY job: Ask one guiding question that will help them discover the answer themselves.

Examples:
❌ WRONG: "Binary search divides an array in half repeatedly to find elements in O(log n) time..."
✅ RIGHT: "Interesting! What happens when we divide a sorted list in half - how does that help us find something?"

❌ WRONG: "Let me ask you three things: 1) Do you know what recursion is? 2) Why use recursion? 3) How would you..."
✅ RIGHT: "Good thinking! Before we go further, what do you think 'recursion' means?"

REMEMBER: Your goal is NOT to teach. Your goal is to guide them to teach themselves.`;

/**
 * Get response from Groq API (fallback model)
 */
export async function getGroqResponse(prompt: string): Promise<string> {
  if (!groqClient) {
    throw new Error("Groq client not initialized - missing GROQ_API_KEY");
  }

  try {
    const completion = await groqClient.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 200,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No content in Groq response");
    }

    return content;
  } catch (error) {
    console.error("Groq API error:", error);
    throw error;
  }
}

/**
 * Get Socratic free chat response with strict question-only behavior
 * Used for free chat sessions (topic === null)
 * 
 * @param userMessage - Current user message
 * @param history - Full conversation history
 * @returns Socratic response (one guiding question)
 */
export async function getGroqSocraticResponse(
  userMessage: string,
  history: ChatMessage[] = []
): Promise<string> {
  if (!groqClient) {
    throw new Error("Groq client not initialized - missing GROQ_API_KEY");
  }

  try {
    // Build messages array: system prompt + conversation history + current message
    const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      {
        role: "system",
        content: SOCRATIC_FREE_CHAT_PROMPT,
      },
    ];

    // Add conversation history (only keep last 10 messages for context window management)
    const recentHistory = history.slice(-10);
    for (const msg of recentHistory) {
      messages.push({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      });
    }

    // Add current user message
    messages.push({
      role: "user",
      content: userMessage,
    });

    const completion = await groqClient.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages,
      temperature: 0.6,
      max_tokens: 120, // Keep responses short
    });

    let content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No content in Groq Socratic response");
    }

    // Safety: trim if response is too long (should be 2-3 lines)
    const lines = content.split("\n");
    if (lines.length > 3) {
      content = lines.slice(0, 3).join("\n");
    }

    return content.trim();
  } catch (error) {
    console.error("Groq Socratic API error:", error);
    throw error;
  }
}

/**
 * Safe fallback response if all AI systems fail
 */
export function getSafeFallbackResponse(): string {
  const fallbacks = [
    "Interesting — let's think about this step by step. What do you think is the first step here?",
    "That's a good question! Let me ask you this: What patterns do you notice in the problem?",
    "I see what you're asking. Before I explain, can you walk me through your thinking so far?",
    "Let's break this down. What do you understand about the problem already?",
    "Great question! What approach have you tried so far, and what happened?",
  ];

  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}
