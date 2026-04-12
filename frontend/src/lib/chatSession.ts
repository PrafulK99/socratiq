export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatSession {
  id: string;
  topic: string | null; // null for free chat, string for predefined topics
  title: string; // usually the first user message
  messages: ChatMessage[];
}

const STORAGE_KEY = 'socratiq_chat_sessions';

export function getSessions(): ChatSession[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error('Failed to load sessions from localStorage', err);
    return [];
  }
}

export function saveSession(session: ChatSession): void {
  try {
    const sessions = getSessions();
    const existingIndex = sessions.findIndex((s) => s.id === session.id);
    if (existingIndex >= 0) {
      sessions[existingIndex] = session;
    } else {
      // Prepend to top
      sessions.unshift(session);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch (err) {
    console.error('Failed to save session to localStorage', err);
  }
}

export function createSession(topic: string): ChatSession {
  const newSession: ChatSession = {
    id: crypto.randomUUID(),
    topic,
    title: `New ${topic} Chat`,
    messages: [
      {
        role: 'assistant',
        content: `Welcome to the ${topic} inquiry. I'm your Socratiq coach. What specific problem or concept would you like to explore today?`
      }
    ],
  };
  saveSession(newSession);
  return newSession;
}

export function createFreeChat(): ChatSession {
  const newSession: ChatSession = {
    id: crypto.randomUUID(),
    topic: null,
    title: 'New Chat',
    messages: [
      {
        role: 'assistant',
        content: 'Hi there! What would you like to explore or learn about today? Feel free to ask anything.'
      }
    ],
  };
  saveSession(newSession);
  return newSession;
}
