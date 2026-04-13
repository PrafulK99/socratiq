import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import {
  listAssessmentTests,
  getAssessmentTestDetail,
  submitMcqAttempt,
  submitCodeAttempt,
  gradeMcq,
  getAttemptStats,
  sessionSeed,
} from "../services/assessment.service";

function getParamValue(param: string | string[] | undefined): string | null {
  if (!param) return null;
  if (Array.isArray(param)) return param[0] || null;
  return param;
}

function getSessionId(req: AuthenticatedRequest) {
  const fromQuery = getParamValue(req.query.sessionId as unknown as string | string[] | undefined);
  const fromBody = req.body?.sessionId as string | undefined;
  const fromHeader = req.headers["x-session-id"] as string | undefined;
  return fromQuery || fromBody || fromHeader || undefined;
}

const LEGACY_TOPIC_TO_TEST: Record<string, string> = {
  "binary-search": "test-bs",
  "merge-sort": "test-ms",
  "two-pointers": "test-tp",
  "sliding-window": "test-sw",
  "dynamic-programming": "test-dp",
  percentages: "test-pc",
  "time-work": "test-tw",
  "profit-loss": "test-pl",
};

function resolveLegacyTestId(topic?: string | null): string | null {
  if (!topic) return null;
  return LEGACY_TOPIC_TO_TEST[topic] || null;
}

export async function assessmentTestsHandler(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const tests = listAssessmentTests();
    return res.json({ tests });
  } catch (error) {
    return next(error);
  }
}

export async function assessmentTestDetailHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const testId = getParamValue(req.params.testId as unknown as string | string[] | undefined);
    if (!testId) {
      return res.status(400).json({ error: "testId is required" });
    }

    let attemptInfo: { attempts: number; remaining: number; allowed: boolean } | null = null;
    if (req.user?.id) {
      attemptInfo = await getAttemptStats({ userId: req.user.id, testId });
      if (!attemptInfo.allowed) {
        return res.status(403).json({
          error: "Maximum attempts reached for this test",
          attempts: attemptInfo.attempts,
          remaining: attemptInfo.remaining,
        });
      }
    }

    const sessionId = getSessionId(req);
    const seed = sessionSeed(sessionId, (attemptInfo?.attempts || 0) + 1);
    const test = await getAssessmentTestDetail(testId, req.user?.id, seed);
    if (!test) {
      return res.status(404).json({ error: "Test not found" });
    }

    return res.json({
      ...test,
      attempt: {
        attempts: attemptInfo?.attempts || 0,
        remaining: attemptInfo?.remaining ?? 3,
        max: 3,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function submitMcqHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { testId, answers } = req.body || {};
    if (!testId || !answers) {
      return res.status(400).json({ error: "testId and answers are required" });
    }

    const result = await submitMcqAttempt({ userId: req.user.id, testId, answers });
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

export async function submitCodeHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { testId, questionId, language, code } = req.body || {};
    if (!testId || !questionId || !language || !code) {
      return res.status(400).json({ error: "testId, questionId, language, code are required" });
    }

    const result = submitCodeAttempt({ testId, questionId, language, code });
    if (!result) {
      return res.status(404).json({ error: "Coding question not found" });
    }
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

export async function submitFullHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { testId, answers } = req.body || {};
    if (!testId || !answers) {
      return res.status(400).json({ error: "testId and answers are required" });
    }

    const graded = await submitMcqAttempt({ userId: req.user.id, testId, answers });
    return res.json(graded);
  } catch (error) {
    return next(error);
  }
}

export async function assessmentUnlockLegacyHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { topic } = req.body || {};
    const testId = resolveLegacyTestId(topic);
    if (!testId) {
      return res.status(404).json({ error: "Assessment not found" });
    }
    return res.json({ unlocked: true });
  } catch (error) {
    return next(error);
  }
}

export async function assessmentQuestionsLegacyHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const topic = getParamValue(req.query.topic as unknown as string | string[] | undefined);
    const testId = resolveLegacyTestId(topic || undefined);
    if (!testId) {
      return res.status(404).json({ error: "Assessment not found" });
    }

    let attemptInfo: { attempts: number; remaining: number; allowed: boolean } | null = null;
    if (req.user?.id) {
      attemptInfo = await getAttemptStats({ userId: req.user.id, testId });
      if (!attemptInfo.allowed) {
        return res.status(403).json({
          error: "Maximum attempts reached for this test",
          attempts: attemptInfo.attempts,
          remaining: attemptInfo.remaining,
        });
      }
    }

    const sessionId = getSessionId(req);
    const seed = sessionSeed(sessionId, (attemptInfo?.attempts || 0) + 1);
    const test = await getAssessmentTestDetail(testId, req.user?.id, seed);
    if (!test) {
      return res.status(404).json({ error: "Assessment not found" });
    }

    const questions = test.mcq.map((q) => ({
      id: q.id,
      prompt: q.question,
      options: q.options,
    }));

    return res.json({ questions, attempt: attemptInfo || { attempts: 0, remaining: 3, allowed: true } });
  } catch (error) {
    return next(error);
  }
}

export async function assessmentSubmitLegacyHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { topic, answers } = req.body || {};
    const testId = resolveLegacyTestId(topic);
    if (!testId || !answers) {
      return res.status(400).json({ error: "topic and answers are required" });
    }

    if (req.user?.id) {
      const graded = await submitMcqAttempt({ userId: req.user.id, testId, answers });
      return res.json(graded);
    }

    const graded = gradeMcq(testId, answers, req.user?.id);
    return res.json(graded);
  } catch (error) {
    return next(error);
  }
}
