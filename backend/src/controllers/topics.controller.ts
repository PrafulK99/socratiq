import type { Request, Response, NextFunction } from "express";
import { getTopics } from "../services/topics.service";

export async function topicsHandler(_req: Request, res: Response, next: NextFunction) {
  try {
    const topics = getTopics();
    return res.json({ topics });
  } catch (error) {
    return next(error);
  }
}
