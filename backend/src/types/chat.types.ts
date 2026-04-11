export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id?: string;
  session_id: string;
  role: ChatRole;
  content: string;
  topic?: string | null;
  created_at?: string;
}

export interface ChatRequestBody {
  sessionId: string;
  message: string;
  topic?: string;
}

export interface AnalyzeRequestBody {
  sessionId: string;
}
