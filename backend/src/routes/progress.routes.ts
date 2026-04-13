import express from "express";
import { progressHandler, getUserProgressHandler, getUserTopicProgressHandler } from "../controllers/progress.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = express.Router();

// Record new progress
router.post("/", requireAuth, progressHandler);

// Preferred routes
router.get("/user", requireAuth, getUserProgressHandler);
router.get("/user/topic/:topic", requireAuth, getUserTopicProgressHandler);

// Backward-compatible routes used by existing frontend calls
router.get("/user/:userId", requireAuth, getUserProgressHandler);
router.get("/user/:userId/topic/:topic", requireAuth, getUserTopicProgressHandler);

export default router;
