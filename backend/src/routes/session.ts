/**
 * Express Route for Session interactions (AI responder)
 */
import { Router, Request, Response } from "express";
import { generateAIResponse } from "../ai/engine";
import { checkMastery } from "../ai/evaluator";

type SessionState = {
  attempts: number;
  correctAnswers: number;
  totalAttempts: number;
  difficulty: "easy" | "medium" | "hard";
  mistakes: string[];
};

// In-memory session store (keep it simple for hackathon)
const sessions: Record<string, SessionState> = {};

const router = Router();

// POST /session/respond
router.post("/respond", async (req: Request, res: Response) => {
  console.log("POST /session/respond hit");
  try {
    const { sessionId, question, userAnswer, demoMode } = req.body;

    // Validate minimal requirements
    if (!sessionId || !question || typeof userAnswer !== 'string') {
      return res.status(400).json({ error: "Missing required fields (sessionId, question, userAnswer)" });
    }

    // 1. Initialize session if it does not exist
    if (!sessions[sessionId]) {
      sessions[sessionId] = {
        attempts: 1,
        correctAnswers: 0,
        totalAttempts: 0,
        difficulty: "easy",
        mistakes: []
      };
    }
    
    const session = sessions[sessionId];

    // 2. Simple correctness check mock
    const isCorrect = userAnswer.toLowerCase().includes("left");

    // Lock in the current attempt count for this evaluation
    const currentAttempt = session.attempts;

    // 3. Call AI Engine with session state BEFORE incrementing
    const aiResponse = await generateAIResponse({
      question,
      userAnswer,
      isCorrect,
      attempts: currentAttempt,
      difficulty: session.difficulty,
      mistakes: session.mistakes,
      demoMode: !!demoMode
    });

    // 4. Update session state with new AI feedback
    session.difficulty = aiResponse.nextDifficulty as "easy" | "medium" | "hard";
    
    // Add unique new weaknesses
    for (const weakness of aiResponse.weaknesses) {
      if (!session.mistakes.includes(weakness)) {
        session.mistakes.push(weakness);
      }
    }
    
    // Increment attempts AFTER processing AI response
    session.totalAttempts += 1;
    if (isCorrect) {
      session.correctAnswers += 1;
      session.attempts = 1; // Reset attempt counter to 1 for the next challenge
    } else {
      session.attempts += 1;
    }

    // 5. Mastery Check
    const masteryUnlocked = checkMastery({
      correctAnswers: session.correctAnswers,
      totalAttempts: session.totalAttempts
    });

    // 6. Return response
    return res.json({
      message: aiResponse.message,
      nextDifficulty: session.difficulty,
      hintLevel: aiResponse.hintLevel,
      weaknesses: session.mistakes,
      masteryUnlocked,
      attempts: isCorrect ? 1 : currentAttempt
    });
    
  } catch (error) {
    console.error("Failed to generate AI response:", error);
    
    // DEMO STABILITY LAYER - Fallback & Error Handling
    const isTimeoutOrValidation = error instanceof Error && 
      (error.message === "TIMEOUT" || error.message === "INVALID_RESPONSE");
      
    // Replace generic errors with safe coaching message (Task 7)
    // Use the explicit fallback message for timeouts/validation (Task 3)
    const fallbackMessage = isTimeoutOrValidation 
      ? "You're on the right track — think about how your approach behaves when duplicates exist. What could you adjust?"
      : "You're close — think about how your condition behaves with edge cases. What could you refine?";

    return res.json({
      message: fallbackMessage,
      nextDifficulty: "easy",
      hintLevel: 1,
      weaknesses: [],
      masteryUnlocked: false,
      attempts: 1
    });
  }
});

// POST /session/reset
router.post("/reset", (req: Request, res: Response) => {
  console.log("POST /session/reset hit");
  const { sessionId } = req.body;
  
  if (!sessionId) {
    return res.status(400).json({ error: "sessionId is required" });
  }

  delete sessions[sessionId];

  return res.json({ success: true, message: `Session ${sessionId} reset successfully.` });
});

// GET /session/status (optional endpoint for frontend loading state)
router.get("/status", (req: Request, res: Response) => {
  return res.json({ status: "thinking" });
});

export default router;
