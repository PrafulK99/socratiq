export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const COMMON_PREFIXES = [
  "what is",
  "explain",
  "define",
  "how does",
  "example of",
  "difference between",
  "formula for",
  "code for",
  "time complexity of",
  "space complexity of",
  "why is",
  "prerequisite for",
  "steps of",
  "syntax of",
  "merge step",
  "sorted array condition",
  "work efficiency",
  "percentage formula",
];

export function stripPrefixes(input: string): string {
  let text = normalizeText(input);
  for (const prefix of COMMON_PREFIXES) {
    if (text.startsWith(prefix + " ")) {
      text = text.slice(prefix.length + 1);
      break;
    }
  }
  return text;
}

export function tokenize(input: string): string[] {
  return stripPrefixes(input).split(" ").filter(Boolean);
}

export function keywordOverlapScore(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setA = new Set(a);
  let overlap = 0;
  for (const word of b) {
    if (setA.has(word)) overlap += 1;
  }
  const ratio = overlap / Math.max(a.length, b.length);
  if (ratio >= 0.7) return 75;
  if (ratio >= 0.5) return 65;
  if (ratio >= 0.3) return 55;
  return 0;
}

export function partialSimilarityScore(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a.includes(b) || b.includes(a)) return 65;
  return 0;
}
