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
    const { sessionId, question, userAnswer } = req.body;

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
      mistakes: session.mistakes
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
    return res.status(500).json({ error: "Internal server error generating response." });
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

export default router;
