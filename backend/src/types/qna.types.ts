export interface QnaEntry {
  id: string;
  mode: "dsa" | "aptitude";
  topic: string;
  question: string;
  answer: string;
  keywords: string[];
  aliases: string[];
  difficulty: "easy" | "medium" | "hard";
  type: string;
  followUpQuestion?: string;
}

export interface QnaMatch {
  entry: QnaEntry;
  score: number;
  reason: string;
}
