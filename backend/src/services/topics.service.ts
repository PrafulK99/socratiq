export interface TopicResource {
  id: string;
  mode: "dsa" | "aptitude";
  title: string;
  description: string;
  category: string;
  difficulty: "Fundamental" | "Intermediate" | "Critical";
  icon: string;
  imageUrl?: string;
  conceptText: string;
  videoUrl?: string;
  audioUrl?: string;
  assessmentLockedByDefault?: boolean;
  assessmentCount?: number;
  assessmentTime?: string;
  averageScore?: number;
}

const TOPIC_RESOURCES: TopicResource[] = [
  {
    id: "binary-search",
    mode: "dsa",
    title: "Binary Search",
    description: "Efficiently search a sorted array by halving the search space.",
    category: "Algorithms",
    difficulty: "Fundamental",
    icon: "search",
    conceptText:
      "Binary search works on sorted arrays by repeatedly checking the middle element and discarding half the search space.",
    videoUrl: "https://www.youtube.com/watch?v=ZfK4cZpK6y0",
    audioUrl: "https://example.com/audio/binary-search",
    assessmentLockedByDefault: true,
    assessmentCount: 5,
    assessmentTime: "15 mins",
    averageScore: 85,
  },
  {
    id: "two-pointers",
    mode: "dsa",
    title: "Two Pointers",
    description: "Use two indices to scan arrays efficiently and solve pair-based problems.",
    category: "Algorithms",
    difficulty: "Fundamental",
    icon: "swap_horiz",
    conceptText:
      "The two pointers technique uses two indices moving towards each other (or in the same direction) to solve problems like pair sums, removing duplicates, and container problems in O(n) time.",
    videoUrl: "https://www.youtube.com/watch?v=On03HWe2tZM",
    assessmentLockedByDefault: true,
    assessmentCount: 5,
    assessmentTime: "15 mins",
    averageScore: 0,
  },
  {
    id: "sliding-window",
    mode: "dsa",
    title: "Sliding Window",
    description: "Maintain a window over contiguous elements to optimize subarray problems.",
    category: "Algorithms",
    difficulty: "Intermediate",
    icon: "view_carousel",
    conceptText:
      "The sliding window technique maintains a subset (window) of elements and slides it across the array, updating the result incrementally instead of recomputing from scratch.",
    videoUrl: "https://www.youtube.com/watch?v=MK-NZ4hN7rs",
    assessmentLockedByDefault: true,
    assessmentCount: 6,
    assessmentTime: "20 mins",
    averageScore: 0,
  },
  {
    id: "merge-sort",
    mode: "dsa",
    title: "Merge Sort",
    description: "Divide-and-conquer sorting algorithm with O(n log n) time.",
    category: "Algorithms",
    difficulty: "Intermediate",
    icon: "sort",
    conceptText:
      "Merge sort splits the array, sorts each half, and merges them in order.",
    videoUrl: "https://www.youtube.com/watch?v=4VqmGXwpLqc",
    audioUrl: "https://example.com/audio/merge-sort",
    assessmentLockedByDefault: true,
    assessmentCount: 8,
    assessmentTime: "25 mins",
    averageScore: 78,
  },
  {
    id: "percentages",
    mode: "aptitude",
    title: "Percentages",
    description: "Understand percentage increase, decrease, and comparisons.",
    category: "Mathematics",
    difficulty: "Fundamental",
    icon: "percent",
    conceptText:
      "Percentages describe parts per hundred. Practice converting fractions to percentages and applying percent change.",
    videoUrl: "https://www.youtube.com/watch?v=0O5B2s5Rr2I",
    audioUrl: "https://example.com/audio/percentages",
    assessmentLockedByDefault: true,
    assessmentCount: 10,
    assessmentTime: "20 mins",
    averageScore: 92,
  },
  {
    id: "time-work",
    mode: "aptitude",
    title: "Time and Work",
    description: "Solve work-rate problems with units and combined work.",
    category: "Mathematics",
    difficulty: "Intermediate",
    icon: "schedule",
    conceptText:
      "Time and work problems use rates: Work = Rate x Time. Combine rates for multiple workers.",
    videoUrl: "https://www.youtube.com/watch?v=3bN8X2G7Gm0",
    audioUrl: "https://example.com/audio/time-work",
    assessmentLockedByDefault: true,
    assessmentCount: 8,
    assessmentTime: "25 mins",
    averageScore: 88,
  },
  {
    id: "dynamic-programming",
    mode: "dsa",
    title: "Dynamic Programming",
    description: "Optimize complex problems by breaking them into subproblems.",
    category: "Advanced",
    difficulty: "Critical",
    icon: "memory",
    conceptText:
      "Dynamic programming solves overlapping subproblems using memoization and tabulation techniques.",
    videoUrl: "https://www.youtube.com/watch?v=oBt53YbR9Kk",
    audioUrl: "https://example.com/audio/dp",
    assessmentLockedByDefault: true,
    assessmentCount: 12,
    assessmentTime: "45 mins",
    averageScore: 0,
  },
  {
    id: "profit-loss",
    mode: "aptitude",
    title: "Profit & Loss",
    description: "Understand business mathematics and financial calculations.",
    category: "Mathematics",
    difficulty: "Intermediate",
    icon: "trending_up",
    conceptText:
      "Profit and loss calculations determine financial gains or losses using cost price and selling price formulas.",
    videoUrl: "https://www.youtube.com/watch?v=gFrNDvR5WcM",
    audioUrl: "https://example.com/audio/profit-loss",
    assessmentLockedByDefault: true,
    assessmentCount: 6,
    assessmentTime: "20 mins",
    averageScore: 0,
  },
];

export function getTopics() {
  return TOPIC_RESOURCES;
}

export function getTopicById(id: string) {
  return TOPIC_RESOURCES.find((topic) => topic.id === id);
}
