import { geminiModel } from "../lib/gemini";
import { getGroqResponse, getSafeFallbackResponse } from "./groq.service";
import type { ChatMessage, SessionStage } from "../types/chat.types";

interface GenerateTutorReplyInput {
  message: string;
  topic?: string;
  mode?: "dsa" | "aptitude";
  history: ChatMessage[];
  stage?: SessionStage;
}

interface TutorReplyResponse {
  message: string;
  isFromGemini: boolean; // true if from real API, false if from mock
}

const SYSTEM_INSTRUCTIONS = `You are Socratiq, an AI thinking coach and Socratiq tutor.
Rules:
- Never provide direct answers immediately.
- Guide the learner with questions first.
- Offer hints step by step.
- Encourage reasoning and reflection.
- Be concise, supportive, and friendly.
- If the user asks for the final answer, ask them to attempt a step before proceeding.
- Focus on DSA and aptitude coaching.`;

/**
 * Stage-specific guidance injected into the prompt so Gemini stays aligned
 * with the current Socratiq learning phase for Binary Search.
 */
const STAGE_CONTEXT: Record<SessionStage, string> = {
  prerequisite: "Student is learning prerequisites. Ask if they understand sorted arrays. Guide them to explain why sorting matters.",
  intuition: "Student is building intuition. Ask them to imagine practical scenarios. Guide them to think about more efficient approaches than linear search.",
  problem: "Student is identifying the problem. Encourage them to think about dividing the search space. Questions: How can we eliminate half? How does one comparison help?",
  concept: "Student is grasping the core concept. Explain binary search simply: pick middle, compare, eliminate half. Use a small example like [1, 3, 5, 7, 9].",
  reinforcement: "Student understands the concept. Ask specific directional questions: If middle < target, which side do we search? Why? Guide pointer movement thinking.",
  assessment: "Student is ready for assessment. Ask conceptual and scenario questions. Example: 'In array [1,3,5,7,9], searching for 7, what's the first middle value we check?'",
};

/**
 * Mock Socratiq responses for free tier testing
 */
const MOCK_RESPONSES: Record<SessionStage, string[]> = {
  prerequisite: [
    "That's a great question! Before we dive into Binary Search, let me ask you something: Do you know what a sorted array is? 🤔",
    "Interesting perspective! Let me ask you this: Have you ever used a dictionary or an index in a textbook? How did you find things quickly? 📖",
    "Good thinking! Here's something to consider: If I told you a list was in order, how would that help you find something faster than just scanning from the start?",
  ],
  intuition: [
    "Exactly! You're building good intuition. Now imagine you're searching for a name in an alphabetically sorted phone book. Would you start at page 1, or would you open somewhere in the middle? 📞",
    "Smart observation! Think about this: If I checked the middle and it was too small, which half should I focus on next? Why? 🧠",
    "Great insight! Here's the key idea: Every time you make ONE comparison, you can eliminate HALF of the remaining options. Can you see why that's powerful?",
  ],
  problem: [
    "Brilliant question! Let me guide you: How many times can you divide a list of 1000 items in half before you're left with just 1? 🎯",
    "I like where your head is at! Think about this: If you check the middle of [1,3,5,7,9] and it's 5, and you're looking for something bigger, what part of the list can you safely ignore? 🔍",
    "Excellent reasoning! Now: Can you explain in your own words why we'd pick the middle first instead of the first or last element?",
  ],
  concept: [
    "Perfect! You've got the core idea. 🎉 Binary Search is: Look at the middle → Compare → Throw away half → Repeat. Why is this so much faster than checking every element?",
    "Exactly right! The magic is that EVERY comparison cuts your search space in half. That's why it takes only ~10 steps to search a million items! ⚡",
    "You're nailing it! Imagine a sorted array [1,3,5,7,9,11]. First middle point is 5. If we're looking for 7, we'd ignore the left half [1,3,5]. Can you trace the next step?",
  ],
  reinforcement: [
    "Great question! Let me test your understanding: If middle < target, do we search LEFT or RIGHT? And why? 🎯",
    "Fantastic thinking! Now let's challenge it: In array [2,4,6,8,10], searching for 4, walk me through each comparison you'd make.",
    "Wonderful insight! Here's the tricky part: What happens if the array ISN'T sorted? Would Binary Search still work? Why or why not? 🤔",
  ],
  assessment: [
    "Excellent! You're ready to think deeper. Can you design how Binary Search would handle an array with duplicate values? Think: [1,2,2,2,3]",
    "Smart observation! Challenge: How would you modify Binary Search to find the FIRST (or LAST) occurrence of a value? 🎯",
    "Great reasoning! Final question: What's the time complexity of Binary Search? And how does that compare to a simple linear scan? ⚡",
  ],
};

/**
 * Generate a mock Socratiq response based on learning stage
 */
function generateMockResponse(stage: SessionStage, topic?: string): string {
  const responses = MOCK_RESPONSES[stage] || MOCK_RESPONSES.prerequisite;
  const randomIndex = Math.floor(Math.random() * responses.length);
  return responses[randomIndex];
}

export async function generateTutorReply(input: GenerateTutorReplyInput): Promise<TutorReplyResponse> {
  const { message, topic, history, mode, stage } = input;

  try {
    const topicLine = topic ? `Topic: ${topic}` : "Topic: (not provided)";
    const modeLine = mode ? `Mode: ${mode}` : "Mode: (not provided)";
    const stageLine = stage ? `Current learning stage: ${stage}. ${STAGE_CONTEXT[stage]}` : "";
    const historyText = history
      .map((m) => `${m.role === "assistant" ? "Assistant" : "User"}: ${m.content}`)
      .join("\n");

    const prompt = `${SYSTEM_INSTRUCTIONS}\n${modeLine}\n${topicLine}\n${stageLine}\n\nConversation so far:\n${historyText}\n\nUser: ${message}\nAssistant (keep to 2-3 lines max):`;

    // Try Gemini first
    try {
      console.log("📡 Attempting Gemini API...");
      const result = await geminiModel.generateContent(prompt);
      const text = result.response.text();
      console.log("✅ Using Gemini");
      return {
        message: text.trim(),
        isFromGemini: true,
      };
    } catch (geminiError) {
      console.warn("⚠️ Gemini failed, attempting Groq fallback...", (geminiError as Error).message);

      // Fallback to Groq
      try {
        const groqResponse = await getGroqResponse(prompt);
        console.log("✅ Using Groq (fallback)");
        return {
          message: groqResponse.trim(),
          isFromGemini: false,
        };
      } catch (groqError) {
        console.warn("⚠️ Groq also failed, using safe fallback...", (groqError as Error).message);

        // Ultimate fallback to safe response
        return {
          message: getSafeFallbackResponse(),
          isFromGemini: false,
        };
      }
    }
  } catch (error) {
    // Outer catch for any unexpected errors
    console.error("❌ Unexpected error in generateTutorReply:", (error as Error).message);
    return {
      message: getSafeFallbackResponse(),
      isFromGemini: false,
    };
  }
}
