import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import { checkAssessmentUnlock, submitAssessment, getAssessmentQuestions } from "../services/assessment.service";
import type { AssessmentUnlockBody, AssessmentSubmitBody } from "../types/chat.types";

export async function assessmentUnlockHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const body = req.body as AssessmentUnlockBody;
    const { topic } = body || {};

    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!topic) {
      return res.status(400).json({ error: "topic is required" });
    }

    const result = await checkAssessmentUnlock(req.user.id, topic);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

export async function assessmentQuestionsHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const topic = req.query.topic as string | undefined;
    if (!topic) {
      return res.status(400).json({ error: "topic is required" });
    }

    const questions = await getAssessmentQuestions(topic);
    return res.json({ questions });
  } catch (error) {
    return next(error);
  }
}

export async function assessmentSubmitHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const body = req.body as AssessmentSubmitBody;
    const { topic, mode, answers } = body || {};

    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!topic || !mode || !answers) {
      return res.status(400).json({ error: "topic, mode, answers are required" });
    }

    const result = await submitAssessment({
      userId: req.user.id,
      topic,
      mode,
      answers,
    });

    return res.json(result);
  } catch (error) {
    return next(error);
  }
}
