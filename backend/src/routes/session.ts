/**
 * Express Route for Session interactions (dynamic AI-powered Socratiq tutor)
 *
 * Uses Gemini AI to dynamically generate personalized Socratiq responses
 * based on user answers and learning stage.
 */
import { Router, Request, Response } from "express";
import { generateTutorReply } from "../services/gemini.service";
import type { ChatMessage, SessionStage } from "../types/chat.types";

type TopicKey = "binary_search" | "two_pointers" | "sliding_window" | "merge_sort" | "dynamic_programming" | "percentages" | "time_work" | "profit_loss";

interface SessionState {
  stage: SessionStage;
  topic: TopicKey;
  messageHistory: ChatMessage[];
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getDelay(message: string) {
  if (message.length < 80) return 800;
  if (message.length < 150) return 1200;
  if (message.length < 300) return 1500;
  return 2000;
}

/**
 * Detects the intended topic from user message or request topic field.
 * Supports all 8 curriculum topics.
 */
function detectTopic(message: string, topicHint?: string): TopicKey {
  const text = `${message} ${topicHint || ""}`.toLowerCase();
  if (text.includes("two pointer") || text.includes("2 pointer")) return "two_pointers";
  if (text.includes("sliding window")) return "sliding_window";
  if (text.includes("merge sort") || text.includes("merge")) return "merge_sort";
  if (text.includes("dynamic") || text.includes("dp") || text.includes("coin change")) return "dynamic_programming";
  if (text.includes("percent")) return "percentages";
  if (text.includes("time") || text.includes("work") || text.includes("pipe")) return "time_work";
  if (text.includes("profit") || text.includes("loss") || text.includes("commerce")) return "profit_loss";
  // Default to binary search
  return "binary_search";
}

/** Human-friendly topic names for responses */
const TOPIC_NAMES: Record<TopicKey, string> = {
  binary_search: "Binary Search",
  two_pointers: "Two Pointers",
  sliding_window: "Sliding Window",
  merge_sort: "Merge Sort",
  dynamic_programming: "Dynamic Programming",
  percentages: "Percentages",
  time_work: "Time & Work",
  profit_loss: "Profit & Loss",
};

/** Stage progression order */
const STAGE_ORDER: SessionStage[] = ["prerequisite", "intuition", "problem", "concept", "reinforcement", "assessment"];

function getNextStage(currentStage: SessionStage): SessionStage {
  const currentIndex = STAGE_ORDER.indexOf(currentStage);
  if (currentIndex === -1) return "prerequisite";
  if (currentIndex >= STAGE_ORDER.length - 1) return "assessment"; // Stay at assessment
  return STAGE_ORDER[currentIndex + 1];
}

// ═══════════════════════════════════════════════════════════════════════════════
// Gemini AI Powered Session Management (Dynamic Responses)
// ═══════════════════════════════════════════════════════════════════════════════
// NOTE: Hardcoded Socratiq flows have been removed. All responses are now
// generated dynamically using Gemini AI with personalized, context-aware dialogue.

// ═══════════════════════════════════════════════════════════════════════════════
// In-memory Session Store
// ═══════════════════════════════════════════════════════════════════════════════

const sessions: Record<string, SessionState> = {};

const router = Router();

// POST /session/respond
router.post("/respond", async (req: Request, res: Response) => {
  try {
    const { sessionId, userAnswer, question } = req.body;

    if (!sessionId || typeof userAnswer !== "string") {
      return res
        .status(400)
        .json({ error: "Missing required fields (sessionId, userAnswer)" });
    }

    // 1. Get or create session — detect topic on first message
    if (!sessions[sessionId]) {
      const detectedTopic = detectTopic(userAnswer, question);
      sessions[sessionId] = {
        stage: "prerequisite",
        topic: detectedTopic,
        messageHistory: [],
      };
    }
    const session = sessions[sessionId];

    // 2. Check if user wants to switch topic mid-conversation (from "assessment" stage)
    if (session.stage === "assessment") {
      const newTopic = detectTopic(userAnswer);
      if (newTopic !== session.topic) {
        session.topic = newTopic;
        session.stage = "prerequisite";
        session.messageHistory = []; // Reset history for new topic
      }
    }

    // 3. Add user message to history
    session.messageHistory.push({
      id: `${sessionId}-msg-${session.messageHistory.length}`,
      session_id: sessionId,
      role: "user",
      content: userAnswer,
      topic: session.topic,
      mode: "dsa",
      created_at: new Date().toISOString(),
    });

    // 4. Generate dynamic AI response using Gemini
    const aiResponse = await generateTutorReply({
      message: userAnswer,
      topic: TOPIC_NAMES[session.topic],
      history: session.messageHistory,
      stage: session.stage,
      mode: "dsa",
    });
    const reply = aiResponse.message;
    const isFromGemini = aiResponse.isFromGemini;

    // 5. Add assistant message to history
    session.messageHistory.push({
      id: `${sessionId}-msg-${session.messageHistory.length}`,
      session_id: sessionId,
      role: "assistant",
      content: reply,
      topic: session.topic,
      mode: "dsa",
      created_at: new Date().toISOString(),
    });

    // 6. Progress to next stage (simple progression through stages)
    const nextStage = getNextStage(session.stage);
    session.stage = nextStage;

    // 7. Simulate AI thinking for demo realism
    await delay(getDelay(reply));

    // 8. Return response payload
    return res.json({
      message: reply,
      stage: session.stage,
      topic: session.topic,
      topicName: TOPIC_NAMES[session.topic],
      nextDifficulty: "easy",
      hintLevel: 0,
      weaknesses: [],
      masteryUnlocked: session.stage === "assessment",
      attempts: 1,
      isFromGemini,
    });
  } catch (error) {
    console.error("Failed to generate AI response:", error);

    return res.json({
      message:
        "Hmm, something went wrong on my end. Let's try again. What do you think about what we discussed?",
      stage: "prerequisite",
      nextDifficulty: "easy",
      hintLevel: 0,
      weaknesses: [],
      masteryUnlocked: false,
      attempts: 1,
    });
  }
});

// POST /session/reset
router.post("/reset", (req: Request, res: Response) => {
  const { sessionId } = req.body;

  if (!sessionId) {
    return res.status(400).json({ error: "sessionId is required" });
  }

  delete sessions[sessionId];

  return res.json({
    success: true,
    message: `Session ${sessionId} reset successfully.`,
  });
});

// GET /session/status
router.get("/status", (_req: Request, res: Response) => {
  return res.json({ status: "ready" });
});

export default router;
