import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import {
  listAssessmentTests,
  getAssessmentTestDetail,
  submitMcqAttempt,
  submitCodeAttempt,
  gradeMcq,
} from "../services/assessment.service";

function getParamValue(param: string | string[] | undefined): string | null {
  if (!param) return null;
  if (Array.isArray(param)) return param[0] || null;
  return param;
}

const LEGACY_TOPIC_TO_TEST: Record<string, string> = {
  "binary-search": "test-bs",
  "merge-sort": "test-ms",
  percentages: "test-pc",
  "time-work": "test-tw",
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
    const test = getAssessmentTestDetail(testId, req.user?.id);
    if (!test) {
      return res.status(404).json({ error: "Test not found" });
    }
    return res.json(test);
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

    const graded = gradeMcq(testId, answers, req.user.id);
    return res.json(graded);
  } catch (error) {
    return next(error);
  }
}

// Legacy endpoints for existing AssessmentPage.tsx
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
    const test = getAssessmentTestDetail(testId, req.user?.id);
    if (!test) {
      return res.status(404).json({ error: "Assessment not found" });
    }
    const questions = test.mcq.map((q) => ({
      id: q.id,
      prompt: q.question,
      options: q.options,
    }));
    return res.json({ questions });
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
    const graded = gradeMcq(testId, answers, req.user?.id);
    return res.json(graded);
  } catch (error) {
    return next(error);
  }
}
