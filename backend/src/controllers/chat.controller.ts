import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import { handleChat } from "../services/chat.service";
import type { ChatRequestBody } from "../types/chat.types";

export async function chatHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const body = req.body as ChatRequestBody;
    const { message, sessionId, topic, mode } = body || {};

    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({ error: "sessionId is required" });
    }

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "message is required" });
    }

    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const result = await handleChat({
      userId: req.user.id,
      sessionId,
      message,
      topic,
      mode,
    });

    return res.json(result);
  } catch (error) {
    return next(error);
  }
}
