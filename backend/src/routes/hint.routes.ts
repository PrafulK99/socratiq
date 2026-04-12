/**
 * Hint Routes
 * Endpoints for Socratic Practice Coach hints
 */

import express from "express";
import { getHintHandler, analyzeCodeHandler } from "../controllers/hint.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = express.Router();

/**
 * GET /api/hint
 * Get next Socratic hint for a problem
 * Query: ?problemId=binary-search&hintLevel=0
 */
router.get("/", requireAuth, getHintHandler);

/**
 * POST /api/hint/analyze
 * Analyze submitted code and get Socratic feedback
 * Body: { problemId, code, hintLevel, language? }
 */
router.post("/analyze", requireAuth, analyzeCodeHandler);

export default router;
