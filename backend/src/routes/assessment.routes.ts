import express from "express";
import {
  assessmentTestsHandler,
  assessmentTestDetailHandler,
  submitMcqHandler,
  submitCodeHandler,
  submitFullHandler,
  assessmentUnlockLegacyHandler,
  assessmentQuestionsLegacyHandler,
  assessmentSubmitLegacyHandler,
} from "../controllers/assessment.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = express.Router();

router.get("/tests", requireAuth, assessmentTestsHandler);
router.get("/tests/:testId", requireAuth, assessmentTestDetailHandler);
router.post("/submit-mcq", requireAuth, submitMcqHandler);
router.post("/submit-code", requireAuth, submitCodeHandler);
router.post("/submit-coding", requireAuth, submitCodeHandler);
router.post("/submit-full", requireAuth, submitFullHandler);

// Legacy endpoints for existing AssessmentPage.tsx
router.post("/unlock-check", requireAuth, assessmentUnlockLegacyHandler);
router.get("/questions", requireAuth, assessmentQuestionsLegacyHandler);
router.post("/submit", requireAuth, assessmentSubmitLegacyHandler);

export default router;
