import type { Request, Response, NextFunction } from "express";
import { analyzeSession } from "../services/analyze.service";
import type { AnalyzeRequestBody } from "../types/chat.types";

export async function analyzeHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const body = req.body as AnalyzeRequestBody;
    const { sessionId } = body || {};

    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({ error: "sessionId is required" });
    }

    const analysis = await analyzeSession(sessionId);
    return res.json(analysis);
  } catch (error) {
    return next(error);
  }
}
