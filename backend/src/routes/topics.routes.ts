import express from "express";
import { topicsHandler } from "../controllers/topics.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = express.Router();

router.get("/", requireAuth, topicsHandler);

export default router;
