/**
 * Express Route for Session interactions (scripted Socratic responder)
 *
 * Supports multiple topics: Binary Search, Two Pointers, Sliding Window
 * Each topic has a complete Socratic dialogue flow with natural, conversational responses.
 */
import { Router, Request, Response } from "express";

type Stage =
  | "start"
  | "prerequisite"
  | "concept"
  | "reinforcement"
  | "assessment"
  | "done";

type TopicKey = "binary_search" | "two_pointers" | "sliding_window";

type SessionState = {
  stage: Stage;
  topic: TopicKey;
};

type SocraticStep = {
  response: string;
  next: Stage;
};

type StartFlow = {
  response: string;
  next: Stage;
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getDelay(message: string) {
  if (message.length < 80) return 1000;
  if (message.length < 150) return 1500;
  return 2000;
}

/**
 * Detects the intended topic from user message or request topic field.
 */
function detectTopic(message: string, topicHint?: string): TopicKey {
  const text = `${message} ${topicHint || ""}`.toLowerCase();
  if (text.includes("two pointer") || text.includes("2 pointer")) return "two_pointers";
  if (text.includes("sliding window")) return "sliding_window";
  if (text.includes("binary search")) return "binary_search";
  // Default to binary search
  return "binary_search";
}

/** Human-friendly topic names for responses */
const TOPIC_NAMES: Record<TopicKey, string> = {
  binary_search: "Binary Search",
  two_pointers: "Two Pointers",
  sliding_window: "Sliding Window",
};

// ═══════════════════════════════════════════════════════════════════════════════
// Multi-Topic Socratic Flows
// ═══════════════════════════════════════════════════════════════════════════════

interface TopicFlow {
  start: StartFlow;
  prerequisite: { yes: SocraticStep; no: SocraticStep };
  concept: { default: SocraticStep };
  reinforcement: { default: SocraticStep };
  assessment: { default: SocraticStep };
  done: { default: SocraticStep };
}

const flows: Record<TopicKey, TopicFlow> = {
  // ─── Binary Search ────────────────────────────────────────────────────────
  binary_search: {
    start: {
      response:
        "Great choice! Binary Search is one of the most powerful search techniques out there 🔍\n\nBefore we dive in, let me ask you something — do you know what a sorted array is?",
      next: "prerequisite",
    },
    prerequisite: {
      yes: {
        response:
          "Awesome, that's a solid foundation! Since the array is already in order, we can be really clever about how we search.\n\nHere's a thought experiment: imagine you're looking for a word in a dictionary. Would you start from page 1, or would you open it somewhere in the middle? 🤔",
        next: "concept",
      },
      no: {
        response:
          "No worries at all! A sorted array just means the values are arranged in order — like [1, 3, 5, 7, 9].\n\nNow here's the fun part: if I told you to find the number 7 in that list, where would you instinctively look first? The beginning, the end, or somewhere in the middle? 🤔",
        next: "concept",
      },
    },
    concept: {
      default: {
        response:
          "Exactly the right instinct! 💡 That's the core idea behind Binary Search — you check the middle element first.\n\nIf the middle value is too small, you know the target must be in the right half. If it's too big, it's in the left half. Either way, you just eliminated half the options with a single check!\n\nSo tell me — if the middle element is **smaller** than what you're looking for, which direction do you go: left or right?",
        next: "reinforcement",
      },
    },
    reinforcement: {
      default: {
        response:
          "You got it! 🎯 If the middle is smaller than our target, we move to the right half. If it's larger, we go left.\n\nHere's what makes this beautiful — every single step cuts our search space in half. That's why Binary Search runs in O(log n) time instead of O(n).\n\nLet's put it to the test: in the array **[1, 3, 5, 7, 9, 11]**, if you're searching for 7, what's the very first value you'd check?",
        next: "assessment",
      },
    },
    assessment: {
      default: {
        response:
          "Great reasoning! The middle of [1, 3, 5, 7, 9, 11] is index 2, which is **5**.\n\nSince 5 < 7, we'd throw away the left half and search [7, 9, 11]. Next middle is **9**, which is too big, so we go left — and boom, we find **7**! ✅\n\nNow here's a tricky question to think about: what happens if the array is **not sorted**? Would Binary Search still work? Why or why not?",
        next: "done",
      },
    },
    done: {
      default: {
        response:
          "You've nailed it! 🎉 Binary Search only works on sorted data because the whole technique relies on being able to confidently eliminate half the array.\n\n**Quick recap of what you learned:**\n• Always start at the middle\n• Compare and eliminate one half\n• Repeat until found — runs in O(log n)\n\nYou've built a really strong understanding. Want to try another topic like **Two Pointers** or **Sliding Window**?",
        next: "done",
      },
    },
  },

  // ─── Two Pointers ─────────────────────────────────────────────────────────
  two_pointers: {
    start: {
      response:
        "Awesome, let's learn the Two Pointers technique! It's a super elegant trick for array problems 🚀\n\nFirst things first — are you comfortable working with arrays and accessing elements by index?",
      next: "prerequisite",
    },
    prerequisite: {
      yes: {
        response:
          "Perfect! Now picture this: you've got a sorted array like **[1, 3, 5, 7, 9]** and you need to find two numbers that add up to **10**.\n\nThe brute force way would be to check every possible pair — but that's slow. Can you think of a smarter approach if you placed one finger at the start and another at the end? 🤔",
        next: "concept",
      },
      no: {
        response:
          "No problem! An array is just a list of values, like **[1, 3, 5, 7, 9]**, and we access each one by its position (index).\n\nNow imagine this: you put one finger on the first number (1) and another on the last number (9). Their sum is 10. Instead of checking every pair, we found it instantly! How? 🤔",
        next: "concept",
      },
    },
    concept: {
      default: {
        response:
          "That's the magic of Two Pointers! 💡 You set up two positions — **left** at the start and **right** at the end — and move them toward each other.\n\n• If the sum is **too small** → move the left pointer right (to get a bigger number)\n• If the sum is **too big** → move the right pointer left (to get a smaller number)\n• If it **matches** → you found your pair!\n\nThis turns an O(n²) brute force into O(n). So here's a question: when exactly would you move the **left** pointer versus the **right** one?",
        next: "reinforcement",
      },
    },
    reinforcement: {
      default: {
        response:
          "Exactly! 🎯 It's all about the comparison:\n\n• `left + right < target` → the sum is too small, so move **left** forward to increase it\n• `left + right > target` → the sum is too big, so move **right** backward to decrease it\n\nThe beauty is that you only make one pass through the array. No nested loops needed!\n\nLet's test your understanding: given **[1, 2, 4, 6, 8, 10]** and target sum **12**, can you trace through the steps?",
        next: "assessment",
      },
    },
    assessment: {
      default: {
        response:
          "Let's trace it together! Starting with left=1, right=10:\n\n• **1 + 10 = 11** → too small, move left → left=2\n• **2 + 10 = 12** → found it! ✅\n\nThat was just 2 steps instead of checking all 15 pairs! The two pointers technique is incredibly efficient for sorted array problems.\n\n**Key takeaway:** Two Pointers works when you can make a smart decision about which pointer to move based on a condition. It's not just for sums — it works for palindromes, merging, and removing duplicates too!\n\nWant to explore another topic? 🚀",
        next: "done",
      },
    },
    done: {
      default: {
        response:
          "Amazing work! 🎉 You've really grasped the Two Pointers technique.\n\n**What you learned:**\n• Place two pointers at opposite ends\n• Move them inward based on a condition\n• Reduces O(n²) to O(n) for many problems\n\nWant to try **Binary Search** or **Sliding Window** next?",
        next: "done",
      },
    },
  },

  // ─── Sliding Window ───────────────────────────────────────────────────────
  sliding_window: {
    start: {
      response:
        "Great pick! Sliding Window is one of those techniques that feels like an \"aha!\" moment once you get it 🪟\n\nQuick check — do you know what a subarray is? Like a contiguous chunk of an array?",
      next: "prerequisite",
    },
    prerequisite: {
      yes: {
        response:
          "Perfect! So here's a classic problem: given **[2, 1, 5, 1, 3, 2]**, find the maximum sum of any **3 consecutive elements**.\n\nThe naive approach would be to add up every group of 3 separately. But that feels like a lot of repeated work, right? Can you think of what's being recalculated unnecessarily? 🤔",
        next: "concept",
      },
      no: {
        response:
          "No worries! A subarray is just a continuous slice of an array. For example, in **[2, 1, 5, 1, 3, 2]**, the subarrays of size 3 are: [2,1,5], [1,5,1], [5,1,3], [1,3,2].\n\nNow here's a question: if you already know the sum of [2,1,5] = 8, do you really need to add up all three numbers again to get the sum of [1,5,1]? What could you do instead? 🤔",
        next: "concept",
      },
    },
    concept: {
      default: {
        response:
          "Exactly! 💡 You don't need to recalculate from scratch. You just **subtract the element leaving** the window and **add the element entering** it.\n\n• Window [2, 1, 5] = 8\n• Slide → subtract 2, add 1 → [1, 5, 1] = 7\n• Slide → subtract 1, add 3 → [5, 1, 3] = 9 ✨\n\nThat's the Sliding Window! Instead of O(n × k) work, you do O(n). But here's a deeper question: what if the window size isn't fixed? What if you need to find the smallest subarray whose sum exceeds a target?",
        next: "reinforcement",
      },
    },
    reinforcement: {
      default: {
        response:
          "Great question to think about! 🎯 With a variable-size window:\n\n• You **expand** the window (move right pointer) to include more elements\n• You **shrink** it (move left pointer) when a condition is met — like when the sum exceeds the target\n\nThis is incredibly powerful for problems like \"smallest subarray with sum ≥ target\" or \"longest substring without repeating characters\".\n\nLet's test it: given **[2, 1, 5, 1, 3, 2]** with a fixed window of size 3, what's the **maximum** sum you can get? Walk me through the window positions.",
        next: "assessment",
      },
    },
    assessment: {
      default: {
        response:
          "Let's trace it! 🪟\n\n• Window [2, 1, 5] → sum = **8**\n• Slide → [1, 5, 1] → sum = **7**\n• Slide → [5, 1, 3] → sum = **9** ← maximum! ✨\n• Slide → [1, 3, 2] → sum = **6**\n\nThe maximum sum is **9**. And we found it in just one pass through the array!\n\n**The pattern to remember:**\n• Fixed window: slide and update (subtract old, add new)\n• Variable window: expand to explore, shrink when condition is met\n\nYou've got the sliding window technique down! Want to try **Binary Search** or **Two Pointers** next? 🚀",
        next: "done",
      },
    },
    done: {
      default: {
        response:
          "Awesome job! 🎉 You've built a solid understanding of Sliding Window.\n\n**What you learned:**\n• Slide a fixed-size window: subtract outgoing, add incoming\n• Variable window: expand and shrink based on conditions\n• Optimizes O(n×k) brute force to O(n)\n\nWant to explore **Binary Search** or **Two Pointers** next?",
        next: "done",
      },
    },
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// Response Handler
// ═══════════════════════════════════════════════════════════════════════════════

function getBotResponse(
  stage: Stage,
  userMessage: string,
  topic: TopicKey
): SocraticStep {
  const flow = flows[topic];

  switch (stage) {
    case "start": {
      return {
        response: flow.start.response,
        next: flow.start.next,
      };
    }

    case "prerequisite": {
      const lower = userMessage.toLowerCase();
      if (
        lower.includes("yes") ||
        lower.includes("yeah") ||
        lower.includes("yep") ||
        lower.includes("sure") ||
        lower.includes("i know") ||
        lower.includes("i do") ||
        lower.includes("of course") ||
        lower.includes("definitely")
      ) {
        return flow.prerequisite.yes;
      }
      return flow.prerequisite.no;
    }

    case "concept":
      return flow.concept.default;

    case "reinforcement":
      return flow.reinforcement.default;

    case "assessment":
      return flow.assessment.default;

    case "done":
    default:
      return flow.done.default;
  }
}

// In-memory session store (simple hackathon session state)
const sessions: Record<string, SessionState> = {};

const router = Router();

// POST /session/respond
router.post("/respond", async (req: Request, res: Response) => {
  try {
    const { sessionId, userAnswer, question } = req.body;

    if (!sessionId || typeof userAnswer !== "string") {
      return res
        .status(400)
        .json({ error: "Missing required fields (sessionId, userAnswer)" });
    }

    // 1. Get or create session — detect topic on first message
    if (!sessions[sessionId]) {
      const detectedTopic = detectTopic(userAnswer, question);
      sessions[sessionId] = {
        stage: "start",
        topic: detectedTopic,
      };
    }
    const session = sessions[sessionId];

    // 2. Check if user wants to switch topic mid-conversation (from "done" stage)
    if (session.stage === "done") {
      const newTopic = detectTopic(userAnswer);
      if (newTopic !== session.topic) {
        session.topic = newTopic;
        session.stage = "start";
      }
    }

    // 3. Get deterministic scripted response
    const botStep = getBotResponse(session.stage, userAnswer, session.topic);

    // 4. Save updated stage
    session.stage = botStep.next;

    // 5. Simulate AI thinking for demo realism
    await delay(getDelay(botStep.response));

    // 6. Return response payload
    return res.json({
      message: botStep.response,
      stage: session.stage,
      topic: session.topic,
      topicName: TOPIC_NAMES[session.topic],
      nextDifficulty: "easy",
      hintLevel: 0,
      weaknesses: [],
      masteryUnlocked: session.stage === "done",
      attempts: 1,
    });
  } catch (error) {
    console.error("Failed to generate scripted response:", error);

    return res.json({
      message:
        "Hmm, something went wrong on my end. Let's start fresh — what topic would you like to explore? Binary Search, Two Pointers, or Sliding Window?",
      stage: "start",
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

  return res.json({
    success: true,
    message: `Session ${sessionId} reset successfully.`,
  });
});

// GET /session/status
router.get("/status", (_req: Request, res: Response) => {
  return res.json({ status: "ready" });
});

export default router;
