import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import { recordProgress } from "../services/progress.service";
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
