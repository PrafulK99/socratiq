/**
 * Express Route for Session interactions (AI responder)
 */
import { Router, Request, Response } from "express";
import { generateAIResponse } from "../ai/engine";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

// POST /session/respond
router.post("/respond", requireAuth, async (req: Request, res: Response) => {
  console.log("POST /session/respond hit");
  try {
    const { question, userAnswer, isCorrect, attempts, difficulty, mistakes } = req.body;

    // Validate minimal requirements
    if (!question || typeof userAnswer !== 'string') {
      return res.status(400).json({ error: "Missing required fields (question/userAnswer)" });
    }

    const aiResponse = await generateAIResponse({
      question,
      userAnswer,
      isCorrect: isCorrect === true,
      attempts: Number(attempts) || 0,
      difficulty: difficulty || "easy",
      mistakes: Array.isArray(mistakes) ? mistakes : []
    });

    return res.json(aiResponse);
  } catch (error) {
    console.error("Failed to generate AI response:", error);
    return res.status(500).json({ error: "Internal server error generating response." });
  }
});

export default router;
