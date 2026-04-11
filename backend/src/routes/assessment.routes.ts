import express from "express";
import { assessmentUnlockHandler, assessmentSubmitHandler, assessmentQuestionsHandler } from "../controllers/assessment.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = express.Router();

router.post("/unlock-check", requireAuth, assessmentUnlockHandler);
router.post("/submit", requireAuth, assessmentSubmitHandler);
router.get("/questions", requireAuth, assessmentQuestionsHandler);

export default router;
