import express from "express";
import { chatHandler } from "../controllers/chat.controller";

const router = express.Router();

// Chat is available for both authenticated and guest users.
router.post("/", chatHandler);

export default router;
