import express from "express";
import { progressHandler, getUserProgressHandler, getUserTopicProgressHandler } from "../controllers/progress.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = express.Router();

// Record new progress
router.post("/", requireAuth, progressHandler);

// Get all progress for authenticated user
router.get("/user", requireAuth, getUserProgressHandler);

// Get progress for a specific topic
router.get("/user/topic/:topic", requireAuth, getUserTopicProgressHandler);

export default router;
