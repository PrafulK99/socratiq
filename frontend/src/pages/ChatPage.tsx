import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api';

interface Topic {
  id: string;
  mode: 'dsa' | 'aptitude';
  title: string;
  description: string;
  conceptText: string;
  videoUrl?: string;
  audioUrl?: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export function ChatPage() {
  const { topicId } = useParams();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const sessionId = useMemo(() => crypto.randomUUID(), []);

  const topic = topics.find((t) => t.id === topicId);

  useEffect(() => {
    apiFetch<{ topics: Topic[] }>('/topics').then((data) => setTopics(data.topics));
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || !topic) return;
    const userMsg: ChatMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const response = await apiFetch<{ reply: string; hintLevel: number; nextDifficulty: string }>('/chat', {
        method: 'POST',
        body: JSON.stringify({
          sessionId,
          message: userMsg.content,
          topic: topic.id,
          mode: topic.mode,
        }),
      });

      setMessages((prev) => [...prev, { role: 'assistant', content: response.reply }]);
    } finally {
      setLoading(false);
    }
  };

  const recordProgress = async (isCorrect: boolean) => {
    if (!topic) return;
    await apiFetch('/progress', {
      method: 'POST',
      body: JSON.stringify({
        sessionId,
        topic: topic.id,
        mode: topic.mode,
        isCorrect,
        difficulty: 'easy',
      }),
    });
  };

  if (!topic) return <div className="p-8">Loading topic...</div>;

  return (
    <div className="min-h-screen bg-amber-50 p-8">
      <div className="max-w-5xl mx-auto grid lg:grid-cols-3 gap-6">
        <aside className="bg-white rounded-xl p-4 shadow space-y-3">
          <h2 className="text-xl font-bold">{topic.title}</h2>
          <p className="text-sm text-slate-600">{topic.conceptText}</p>
          {topic.videoUrl && (
            <a className="text-sm text-indigo-600 font-semibold" href={topic.videoUrl} target="_blank" rel="noreferrer">
              Watch video
            </a>
          )}
          {topic.audioUrl && (
            <a className="text-sm text-indigo-600 font-semibold" href={topic.audioUrl} target="_blank" rel="noreferrer">
              Listen audio
            </a>
          )}
        </aside>
        <section className="lg:col-span-2 bg-white rounded-xl p-6 shadow flex flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto">
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
                <div className={m.role === 'user' ? 'inline-block bg-black text-white px-4 py-2 rounded-xl' : 'inline-block bg-amber-100 px-4 py-2 rounded-xl'}>
                  {m.content}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <input
              className="flex-1 border rounded-lg px-3 py-2"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your question..."
            />
            <button className="bg-black text-white px-4 py-2 rounded-lg" onClick={sendMessage} disabled={loading}>
              {loading ? 'Thinking...' : 'Send'}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <button className="border px-3 py-1 rounded-lg" onClick={() => recordProgress(true)}>
              Mark Correct
            </button>
            <button className="border px-3 py-1 rounded-lg" onClick={() => recordProgress(false)}>
              Still Confused
            </button>
            <button className="border px-3 py-1 rounded-lg" disabled>
              Voice Input (Coming soon)
            </button>
            <button className="border px-3 py-1 rounded-lg" disabled>
              Image Upload (Coming soon)
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
