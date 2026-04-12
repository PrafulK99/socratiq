/**
 * Hint Controller
 * Handles requests for Socratic hints during problem-solving
 */

import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import { getHint, generateSocraticFeedback } from "../services/hint.service";
import type { HintRequest } from "../types/assessment.types";

/**
 * GET /api/hint - Get next hint for a problem
 * Query params:
 *   - problemId: string (e.g., "binary-search")
 *   - hintLevel: number (current hint level, 0-5)
 *   - code?: string (optional code for analysis)
 *   - language?: string (code language)
 */
export async function getHintHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { problemId, hintLevel, code, language } = req.query;

    // Validate required parameters
    if (!problemId || hintLevel === undefined) {
      return res.status(400).json({
        error: "Missing required parameters: problemId, hintLevel",
      });
    }

    const hintRequest: HintRequest = {
      problemId: String(problemId),
      hintLevel: Math.min(parseInt(String(hintLevel)), 5),
      currentCode: code ? String(code) : undefined,
      language: language ? String(language) : undefined,
    };

    // Get Socratic hint
    const hintResponse = getHint(hintRequest);

    return res.json({
      success: true,
      hint: hintResponse.hint,
      hintLevel: hintResponse.hintLevel,
      guidance: hintResponse.guidance,
      nextQuestion: hintResponse.nextQuestion,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/hint/analyze - Analyze submitted code and provide feedback
 * Body:
 *   - problemId: string
 *   - code: string
 *   - hintLevel: number
 *   - language?: string
 */
export async function analyzeCodeHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { problemId, code, hintLevel, language } = req.body;

    // Validate required parameters
    if (!problemId || !code) {
      return res.status(400).json({
        error: "Missing required parameters: problemId, code",
      });
    }

    const level = hintLevel || 0;

    // Generate Socratic feedback without giving direct answers
    const feedback = generateSocraticFeedback(code, problemId, level);

    return res.json({
      success: true,
      feedback: feedback.feedback,
      suggestion: feedback.suggestion,
      hintLevel: level,
    });
  } catch (error) {
    next(error);
  }
}
