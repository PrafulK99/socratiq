import fs from "fs";
import path from "path";

interface LocalTopicStats {
  attempts: number;
  correct: number;
}

interface LocalUserMetrics {
  totalAttempts: number;
  totalCorrect: number;
  topics: Record<string, LocalTopicStats>;
  updatedAt: string;
}

type LocalMetricsStore = Record<string, LocalUserMetrics>;

const METRICS_DIR = path.resolve(process.cwd(), "src", "data", "runtime");
const METRICS_FILE = path.join(METRICS_DIR, "assessment-metrics.json");

function ensureStoreFile() {
  if (!fs.existsSync(METRICS_DIR)) {
    fs.mkdirSync(METRICS_DIR, { recursive: true });
  }
  if (!fs.existsSync(METRICS_FILE)) {
    fs.writeFileSync(METRICS_FILE, JSON.stringify({}, null, 2), "utf-8");
  }
}

function readStore(): LocalMetricsStore {
  ensureStoreFile();
  try {
    const raw = fs.readFileSync(METRICS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return (parsed || {}) as LocalMetricsStore;
  } catch {
    return {};
  }
}

function writeStore(store: LocalMetricsStore) {
  ensureStoreFile();
  fs.writeFileSync(METRICS_FILE, JSON.stringify(store, null, 2), "utf-8");
}

export function recordLocalAssessmentMetrics(params: {
  userId: string;
  topic: string;
  score: number;
  maxScore: number;
}) {
  const store = readStore();
  const current: LocalUserMetrics = store[params.userId] || {
    totalAttempts: 0,
    totalCorrect: 0,
    topics: {},
    updatedAt: new Date().toISOString(),
  };

  const topicStats = current.topics[params.topic] || { attempts: 0, correct: 0 };
  topicStats.attempts += Math.max(0, params.maxScore || 0);
  topicStats.correct += Math.max(0, params.score || 0);
  current.topics[params.topic] = topicStats;

  current.totalAttempts += Math.max(0, params.maxScore || 0);
  current.totalCorrect += Math.max(0, params.score || 0);
  current.updatedAt = new Date().toISOString();

  store[params.userId] = current;
  writeStore(store);
}

export function getLocalAssessmentDashboard(userId: string) {
  const store = readStore();
  const current = store[userId];
  if (!current) {
    return {
      totalAttempts: 0,
      totalCorrect: 0,
      readinessScore: 0,
      topics: [] as Array<{ topic: string; attempts: number; correct: number; accuracy: number }>,
      strengths: [] as string[],
      weakTopics: [] as string[],
    };
  }

  const topics = Object.entries(current.topics).map(([topic, stats]) => {
    const accuracy = stats.attempts > 0 ? stats.correct / stats.attempts : 0;
    return {
      topic,
      attempts: stats.attempts,
      correct: stats.correct,
      accuracy,
    };
  });

  const strengths = topics.filter((t) => t.accuracy >= 0.7).map((t) => t.topic);
  const weakTopics = topics.filter((t) => t.accuracy < 0.5).map((t) => t.topic);
  const readinessScore = current.totalAttempts > 0 ? Math.round((current.totalCorrect / current.totalAttempts) * 100) : 0;

  return {
    totalAttempts: current.totalAttempts,
    totalCorrect: current.totalCorrect,
    readinessScore,
    topics,
    strengths,
    weakTopics,
  };
}
