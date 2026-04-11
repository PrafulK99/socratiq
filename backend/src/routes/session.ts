/**
 * Express Route for Session interactions (scripted Socratic responder)
 */
import { Router, Request, Response } from "express";

type Stage =
  | "start"
  | "prerequisite"
  | "concept"
  | "reinforcement"
  | "assessment"
  | "done";

type SessionState = {
  stage: Stage;
};

type SocraticStep = {
  response: string;
  next: Stage;
};

type StartFlow = {
  trigger: string[];
  response: string;
  next: Stage;
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getDelay(message: string) {
  if (message.length < 80) return 1200;
  if (message.length < 150) return 1800;
  return 2200;
}

const socraticFlow: {
  start: StartFlow;
  prerequisite: {
    yes: SocraticStep;
    no: SocraticStep;
  };
  concept: {
    default: SocraticStep;
  };
  reinforcement: {
    default: SocraticStep;
  };
  assessment: {
    default: SocraticStep;
  };
  done: {
    default: SocraticStep;
  };
} = {
  start: {
    trigger: ["learn binary search", "binary search", "i want to learn binary search"],
    response:
      "Nice start. Let's begin simple.\nDo you know what a sorted array is?",
    next: "prerequisite",
  },

  prerequisite: {
    yes: {
      response:
        "Good thinking. Binary search works because values are in order.\nNow think about this: if we check the middle first, what advantage do we get?",
      next: "concept",
    },
    no: {
      response:
        "Interesting. A sorted array means values are in order, like [1, 3, 5, 7].\nNow think about this: where would you look first to find 5?",
      next: "concept",
    },
  },

  concept: {
    default: {
      response:
        "Nice, you are on the right track.\nNow think about this: if the middle is not the target, which half can we ignore?",
      next: "reinforcement",
    },
  },

  reinforcement: {
    default: {
      response:
        "Good thinking. We compare the target with the middle value.\nNow think about this: if the middle is smaller, do we move left or right?",
      next: "assessment",
    },
  },

  assessment: {
    default: {
      response:
        "Interesting. You now have the core idea.\nWhy does binary search break if the array is not sorted?",
      next: "done",
    },
  },

  done: {
    default: {
      response:
        "Nice work. You now understand the basics of binary search.\nGreat job staying logical step by step.",
      next: "done",
    },
  },
};

function getBotResponse(stage: Stage, userMessage: string): SocraticStep {
  switch (stage) {
    case "start": {
      const normalizedMessage = userMessage.toLowerCase();
      const matched = socraticFlow.start.trigger.some((trigger) =>
        normalizedMessage.includes(trigger)
      );

      // Keep the demo smooth even if trigger text is slightly different.
      if (matched || normalizedMessage.trim().length > 0) {
        return {
          response: socraticFlow.start.response,
          next: socraticFlow.start.next,
        };
      }

      return {
        response: socraticFlow.start.response,
        next: "start",
      };
    }

    case "prerequisite": {
      const normalizedMessage = userMessage.toLowerCase();
      if (
        normalizedMessage.includes("yes") ||
        normalizedMessage.includes("yeah") ||
        normalizedMessage.includes("yep")
      ) {
        return socraticFlow.prerequisite.yes;
      }
      return socraticFlow.prerequisite.no;
    }

    case "concept":
      return socraticFlow.concept.default;

    case "reinforcement":
      return socraticFlow.reinforcement.default;

    case "assessment":
      return socraticFlow.assessment.default;

    case "done":
    default:
      return socraticFlow.done.default;
  }
}

// In-memory session store (simple hackathon session state)
const sessions: Record<string, SessionState> = {};

const router = Router();

// POST /session/respond
router.post("/respond", async (req: Request, res: Response) => {
  try {
    const { sessionId, userAnswer } = req.body;

    if (!sessionId || typeof userAnswer !== "string") {
      return res
        .status(400)
        .json({ error: "Missing required fields (sessionId, userAnswer)" });
    }

    // 1. Get current stage from session
    if (!sessions[sessionId]) {
      sessions[sessionId] = {
        stage: "start",
      };
    }
    const session = sessions[sessionId];

    // 2. Get deterministic scripted response
    const botStep = getBotResponse(session.stage, userAnswer);

    // 3. Save updated stage
    session.stage = botStep.next;

    // 4. Simulate AI thinking for demo realism
    await delay(getDelay(botStep.response));

    // 5. Return response payload
    return res.json({
      message: botStep.response,
      stage: session.stage,
      nextDifficulty: "easy",
      hintLevel: 0,
      weaknesses: [],
      masteryUnlocked: session.stage === "done",
      attempts: 1,
    });
  } catch (error) {
    console.error("Failed to generate scripted response:", error);

    return res.json({
      message: "Let's keep going. Do you know what a sorted array is?",
      stage: "prerequisite",
      nextDifficulty: "easy",
      hintLevel: 0,
      weaknesses: [],
      masteryUnlocked: false,
      attempts: 1,
    });
  }
});

// POST /session/reset
router.post("/reset", (req: Request, res: Response) => {
  const { sessionId } = req.body;

  if (!sessionId) {
    return res.status(400).json({ error: "sessionId is required" });
  }

  delete sessions[sessionId];

  return res.json({ success: true, message: `Session ${sessionId} reset successfully.` });
});

// GET /session/status
router.get("/status", (_req: Request, res: Response) => {
  return res.json({ status: "ready" });
});

export default router;
