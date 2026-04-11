/**
 * Learning Material Layer
 * Provides short explanations and curated video links for each topic.
 * Used when user intent is "learn" to ground them before Socratic questioning begins.
 *
 * All content is static — no external API calls.
 */

interface LearningMaterial {
  explanation: string;
  videoUrl: string;
  socraticOpener: string;
}

const TOPIC_MATERIALS: Record<string, LearningMaterial> = {
  "binary search": {
    explanation:
      "Binary search works on a sorted array and repeatedly divides the search space in half to efficiently find an element (O(log n)).",
    videoUrl: "https://www.youtube.com/watch?v=8hly31xKli0",
    socraticOpener:
      "Now, think about this — what property must the array have for binary search to work?",
  },
  "merge sort": {
    explanation:
      "Merge sort is a divide-and-conquer algorithm that splits the array into halves, recursively sorts each half, and merges them back in order (O(n log n)).",
    videoUrl: "https://www.youtube.com/watch?v=4VqmGXwpLqc",
    socraticOpener:
      "Here's a question — why do we need to split the array before sorting it?",
  },
  percentages: {
    explanation:
      "A percentage represents a fraction of 100. It's used to compare ratios, calculate discounts, and express proportions in everyday math.",
    videoUrl: "https://www.youtube.com/watch?v=JeVSmq1Nrpw",
    socraticOpener:
      "Quick check — if something costs 200 and is discounted by 15%, how would you calculate the discount amount?",
  },
  "time and work": {
    explanation:
      "Time & Work problems model how fast people or machines complete tasks. The key idea: if A finishes in x days, A's rate is 1/x per day.",
    videoUrl: "https://www.youtube.com/watch?v=NOMN2-eOvSE",
    socraticOpener:
      "Think about this — if A can finish a job in 10 days, what fraction of the job does A complete in 1 day?",
  },
};

/**
 * Retrieves structured learning material for a given topic.
 * Returns a formatted message combining explanation, video link, and Socratic opener.
 * Falls back to a generic response if the topic isn't in the static map.
 */
export function getLearningMaterial(topic?: string): {
  message: string;
  found: boolean;
} {
  if (!topic) {
    return {
      message:
        "Let's start learning! Could you tell me which topic you'd like to explore?",
      found: false,
    };
  }

  const key = topic.toLowerCase().trim();
  const material = TOPIC_MATERIALS[key];

  if (!material) {
    // Graceful fallback for unmapped topics
    return {
      message: `Great — let's dive into ${topic}. What do you already know about it? That'll help me guide you better.`,
      found: false,
    };
  }

  const message = [
    "Great — let's start with the basics.",
    "",
    material.explanation,
    "",
    `🎥 Quick visual explanation:`,
    material.videoUrl,
    "",
    material.socraticOpener,
  ].join("\n");

  return { message, found: true };
}
