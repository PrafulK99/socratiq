import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import { analyzeSession, analyzeUser } from "../services/analyze.service";
import type { AnalyzeRequestBody } from "../types/chat.types";

export async function analyzeHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const body = req.body as AnalyzeRequestBody;
    const { sessionId } = body || {};

    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (sessionId && typeof sessionId === "string") {
      const analysis = await analyzeSession(sessionId);
      return res.json(analysis);
    }

    const analysis = await analyzeUser(req.user.id);
    return res.json(analysis);
  } catch (error) {
    return next(error);
  }
}
