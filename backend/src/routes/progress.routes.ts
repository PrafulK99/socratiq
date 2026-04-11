import express from "express";
import { progressHandler } from "../controllers/progress.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = express.Router();

router.post("/", requireAuth, progressHandler);

export default router;
