export interface TopicResource {
  id: string;
  mode: "dsa" | "aptitude";
  title: string;
  description: string;
  conceptText: string;
  videoUrl?: string;
  audioUrl?: string;
  assessmentLockedByDefault?: boolean;
}

const TOPIC_RESOURCES: TopicResource[] = [
  {
    id: "binary-search",
    mode: "dsa",
    title: "Binary Search",
    description: "Efficiently search a sorted array by halving the search space.",
    conceptText:
      "Binary search works on sorted arrays by repeatedly checking the middle element and discarding half the search space.",
    videoUrl: "https://www.youtube.com/watch?v=ZfK4cZpK6y0",
    audioUrl: "https://example.com/audio/binary-search",
    assessmentLockedByDefault: true,
  },
  {
    id: "merge-sort",
    mode: "dsa",
    title: "Merge Sort",
    description: "Divide-and-conquer sorting algorithm with O(n log n) time.",
    conceptText:
      "Merge sort splits the array, sorts each half, and merges them in order.",
    videoUrl: "https://www.youtube.com/watch?v=4VqmGXwpLqc",
    audioUrl: "https://example.com/audio/merge-sort",
    assessmentLockedByDefault: true,
  },
  {
    id: "percentages",
    mode: "aptitude",
    title: "Percentages",
    description: "Understand percentage increase, decrease, and comparisons.",
    conceptText:
      "Percentages describe parts per hundred. Practice converting fractions to percentages and applying percent change.",
    videoUrl: "https://www.youtube.com/watch?v=0O5B2s5Rr2I",
    audioUrl: "https://example.com/audio/percentages",
    assessmentLockedByDefault: true,
  },
  {
    id: "time-work",
    mode: "aptitude",
    title: "Time and Work",
    description: "Solve work-rate problems with units and combined work.",
    conceptText:
      "Time and work problems use rates: Work = Rate × Time. Combine rates for multiple workers.",
    videoUrl: "https://www.youtube.com/watch?v=3bN8X2G7Gm0",
    audioUrl: "https://example.com/audio/time-work",
    assessmentLockedByDefault: true,
  },
];

export function getTopics() {
  return TOPIC_RESOURCES;
}

export function getTopicById(id: string) {
  return TOPIC_RESOURCES.find((topic) => topic.id === id);
}
