import express from "express";
import { analyzeHandler } from "../controllers/analyze.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = express.Router();

router.post("/", requireAuth, analyzeHandler);

export default router;
