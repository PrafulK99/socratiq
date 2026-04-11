import { supabase } from "../lib/supabase";
import { getProgressByUserTopic } from "./progress.service";

interface AssessmentQuestion {
  id: string;
  prompt: string;
  options: string[];
  answerIndex: number;
}

const ASSESSMENTS: Record<string, AssessmentQuestion[]> = {
  "binary-search": [
    {
      id: "bs-1",
      prompt: "Binary search requires the array to be:",
      options: ["Unsorted", "Sorted", "Randomized", "Unique only"],
      answerIndex: 1,
    },
    {
      id: "bs-2",
      prompt: "Time complexity of binary search is:",
      options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
      answerIndex: 1,
    },
  ],
  "merge-sort": [
    {
      id: "ms-1",
      prompt: "Merge sort uses which strategy?",
      options: ["Greedy", "Divide and Conquer", "DP", "Backtracking"],
      answerIndex: 1,
    },
    {
      id: "ms-2",
      prompt: "Merge sort time complexity is:",
      options: ["O(n^2)", "O(n log n)", "O(log n)", "O(n)"],
      answerIndex: 1,
    },
  ],
  percentages: [
    {
      id: "pc-1",
      prompt: "20% of 150 equals:",
      options: ["20", "30", "35", "40"],
      answerIndex: 1,
    },
    {
      id: "pc-2",
      prompt: "If a value increases from 50 to 60, the percent increase is:",
      options: ["10%", "15%", "20%", "25%"],
      answerIndex: 2,
    },
  ],
  "time-work": [
    {
      id: "tw-1",
      prompt: "If A finishes in 10 days and B in 20 days, together they finish in:",
      options: ["5 days", "6.67 days", "10 days", "15 days"],
      answerIndex: 1,
    },
    {
      id: "tw-2",
      prompt: "Work = Rate × Time is used to solve:",
      options: ["Probability", "Time and Work", "Ratios", "Mixtures"],
      answerIndex: 1,
    },
  ],
};

export async function checkAssessmentUnlock(userId: string, topic: string) {
  const records = await getProgressByUserTopic(userId, topic);
  const attempts = records.length;
  const correct = records.filter((r) => r.is_correct).length;
  const accuracy = attempts > 0 ? correct / attempts : 0;

  const unlocked = attempts >= 3 && accuracy >= 0.6;

  return { unlocked, attempts, accuracy: Math.round(accuracy * 100) };
}

export async function getAssessmentQuestions(topic: string) {
  return ASSESSMENTS[topic] || [];
}

export async function submitAssessment(params: {
  userId: string;
  topic: string;
  mode: "dsa" | "aptitude";
  answers: Record<string, number>;
}) {
  const questions = await getAssessmentQuestions(params.topic);
  const maxScore = questions.length;
  let score = 0;

  const results = questions.map((q) => {
    const userAnswer = params.answers[q.id];
    const correct = userAnswer === q.answerIndex;
    if (correct) score += 1;
    return { id: q.id, correct, answerIndex: q.answerIndex, userAnswer };
  });

  const { error } = await supabase.from("assessment_attempts").insert({
    user_id: params.userId,
    topic: params.topic,
    mode: params.mode,
    score,
    max_score: maxScore,
  });

  if (error) {
    throw new Error(`Failed to store assessment attempt: ${error.message}`);
  }

  return {
    score,
    maxScore,
    results,
    percentage: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
  };
}
