export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id?: string;
  session_id: string;
  role: ChatRole;
  content: string;
  topic?: string | null;
  mode?: string | null;
  created_at?: string;
}

export interface ChatRequestBody {
  sessionId: string;
  message: string;
  topic?: string;
  mode?: "dsa" | "aptitude";
}

export interface AnalyzeRequestBody {
  sessionId?: string;
  userId?: string;
}

export interface ProgressRequestBody {
  sessionId: string;
  topic: string;
  mode: "dsa" | "aptitude";
  isCorrect: boolean;
  hintLevel?: number;
  difficulty?: "easy" | "medium" | "hard";
}

export interface AssessmentUnlockBody {
  topic: string;
}

export interface AssessmentSubmitBody {
  topic: string;
  mode: "dsa" | "aptitude";
  answers: Record<string, number>;
}

/** Socratiq session stage type for guided learning flow */
export type SessionStage = "prerequisite" | "intuition" | "problem" | "concept" | "reinforcement" | "assessment";

/** Response shape returned by the chat endpoint */
export interface ChatResponseBody {
  reply: string;
  hintLevel: number;
  nextDifficulty: string;
  responseSource: string;
  session: {
    sessionId: string;
    topic: string;
    stage: SessionStage;
    progress: number;
  };
}
