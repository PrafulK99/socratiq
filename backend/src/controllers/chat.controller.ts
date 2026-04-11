import type { Request, Response, NextFunction } from "express";
import { handleChat } from "../services/chat.service";
import type { ChatRequestBody } from "../types/chat.types";

export async function chatHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const body = req.body as ChatRequestBody;
    const { message, sessionId, topic } = body || {};

    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({ error: "sessionId is required" });
    }

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "message is required" });
    }

    const reply = await handleChat({ sessionId, message, topic });
    return res.json({ reply });
  } catch (error) {
    return next(error);
  }
}
