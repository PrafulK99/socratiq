import express from "express";
import { chatHandler } from "../controllers/chat.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = express.Router();

router.post("/", requireAuth, chatHandler);

export default router;
