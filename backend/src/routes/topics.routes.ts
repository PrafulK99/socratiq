import express from "express";
import { topicsHandler } from "../controllers/topics.controller";

const router = express.Router();

// Allow unauthenticated access to topics list (topics are public)
router.get("/", topicsHandler);

export default router;
