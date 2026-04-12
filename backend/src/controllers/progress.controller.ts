import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import { recordProgress, getProgressByUser, getProgressByUserTopic } from "../services/progress.service";
import type { ProgressRequestBody } from "../types/chat.types";

export async function progressHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const body = req.body as ProgressRequestBody;
    const { sessionId, topic, mode, isCorrect, hintLevel, difficulty } = body || {};

    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!sessionId || !topic || !mode || typeof isCorrect !== "boolean") {
      return res.status(400).json({ error: "sessionId, topic, mode, isCorrect are required" });
    }

    const result = await recordProgress({
      userId: req.user.id,
      sessionId,
      topic,
      mode,
      isCorrect,
      hintLevel,
      difficulty,
    });

    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

/**
 * GET all progress records for the authenticated user
 */
export async function getUserProgressHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const records = await getProgressByUser(req.user.id);
    return res.json(records);
  } catch (error) {
    return next(error);
  }
}

/**
 * GET progress records for a specific topic
 */
export async function getUserTopicProgressHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { topic } = req.params;
    if (!topic || typeof topic !== 'string') {
      return res.status(400).json({ error: "topic parameter is required" });
    }

    const records = await getProgressByUserTopic(req.user.id, topic);
    return res.json(records);
  } catch (error) {
    return next(error);
  }
}
