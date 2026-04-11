import fs from "fs";
import path from "path";
import { normalizeText, tokenize, keywordOverlapScore, partialSimilarityScore } from "../utils/textMatch";
import type { QnaEntry, QnaMatch } from "../types/qna.types";

let cache: QnaEntry[] | null = null;

function loadQna(): QnaEntry[] {
  if (cache) return cache;
  const filePath = path.join(__dirname, "../data/qna.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  cache = JSON.parse(raw) as QnaEntry[];
  return cache;
}

function scoreEntry(entry: QnaEntry, query: string): QnaMatch | null {
  const normalizedQuery = normalizeText(query);
  const normalizedQuestion = normalizeText(entry.question);

  if (normalizedQuery === normalizedQuestion) {
    return { entry, score: 100, reason: "exact" };
  }

  const aliasMatch = entry.aliases
    .map((a) => normalizeText(a))
    .find((a) => a === normalizedQuery);
  if (aliasMatch) {
    return { entry, score: 90, reason: "alias" };
  }

  const queryTokens = tokenize(query);
  const keywordTokens = entry.keywords.map((k) => normalizeText(k));
  const overlapScore = keywordOverlapScore(keywordTokens, queryTokens);
  if (overlapScore >= 65) {
    return { entry, score: overlapScore, reason: "keyword" };
  }

  const conceptScore = partialSimilarityScore(normalizedQuery, normalizedQuestion);
  if (conceptScore >= 65) {
    return { entry, score: conceptScore, reason: "partial" };
  }

  return null;
}

export function findBestQnaMatch(params: {
  mode?: "dsa" | "aptitude";
  topic?: string;
  message: string;
  threshold?: number;
}): QnaMatch | null {
  const { mode, topic, message, threshold = 70 } = params;
  const entries = loadQna().filter((e) => {
    if (mode && e.mode !== mode) return false;
    if (topic && normalizeText(e.topic) !== normalizeText(topic)) return false;
    return true;
  });

  let best: QnaMatch | null = null;
  for (const entry of entries) {
    const match = scoreEntry(entry, message);
    if (!match) continue;
    if (!best || match.score > best.score) {
      best = match;
    }
  }

  if (best && best.score >= threshold) return best;
  return null;
}

export function resetQnaCache() {
  cache = null;
}
