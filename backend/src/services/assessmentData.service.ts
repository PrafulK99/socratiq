import fs from "fs";
import path from "path";
import type { AssessmentTest, McqQuestion, CodingQuestion } from "../types/assessment.types";

let testCache: AssessmentTest[] | null = null;
let codingCache: CodingQuestion[] | null = null;
const mcqCache = new Map<string, McqQuestion[]>();

function dataPath(...parts: string[]) {
  return path.join(__dirname, "../data/assessments", ...parts);
}

export function loadTests(): AssessmentTest[] {
  if (testCache) return testCache;
  const raw = fs.readFileSync(dataPath("tests.json"), "utf-8");
  testCache = JSON.parse(raw) as AssessmentTest[];
  return testCache;
}

export function loadMcqFile(fileName: string): McqQuestion[] {
  if (mcqCache.has(fileName)) return mcqCache.get(fileName)!;
  const raw = fs.readFileSync(dataPath(fileName), "utf-8");
  const data = JSON.parse(raw) as McqQuestion[];
  mcqCache.set(fileName, data);
  return data;
}

export function loadCodingQuestions(): CodingQuestion[] {
  if (codingCache) return codingCache;
  const raw = fs.readFileSync(dataPath("codingQuestions.json"), "utf-8");
  codingCache = JSON.parse(raw) as CodingQuestion[];
  return codingCache;
}

export function getTestById(testId: string): AssessmentTest | null {
  const tests = loadTests();
  return tests.find((t) => t.id === testId) || null;
}

export function getCodingQuestionById(questionId: string): CodingQuestion | null {
  const questions = loadCodingQuestions();
  return questions.find((q) => q.id === questionId) || null;
}

export function resetAssessmentCache() {
  testCache = null;
  codingCache = null;
  mcqCache.clear();
}
