import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SideNav } from '../components/SideNav';
import { AppTopNav } from '../components/AppTopNav';
import { apiFetch } from '../lib/api';

interface Topic {
  id: string;
  mode: 'dsa' | 'aptitude';
  title: string;
  description: string;
  category?: string;
  conceptText: string;
  imageUrl?: string;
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
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Welcome to the Binary Search inquiry. Imagine you are searching for a specific page in a massive book. Instead of flipping every page, how would you find page 452 efficiently?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sessionId = useMemo(() => crypto.randomUUID(), []);

  const topic = topics.find((t) => t.id === topicId);

  useEffect(() => {
    apiFetch<{ topics: Topic[] }>('/topics').then((data) => setTopics(data.topics));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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

  if (!topic) return <div className="text-on-surface">Loading topic...</div>;

  return (
    <div className="min-h-screen bg-black">
      <AppTopNav />
      <SideNav />

      <main className="pt-28 lg:pl-72 pr-6 pb-12 min-h-screen">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-10 gap-8">
          {/* Left Column: Topic Overview */}
          <section className="lg:col-span-3 space-y-6">
            <div className="glass-panel p-8 rounded-3xl">
              <div className="mb-8">
                <span className="font-sans uppercase tracking-widest text-[10px] text-white block mb-2 opacity-80">
                  {topic.mode === 'dsa' ? 'Algorithm Module' : 'Aptitude Module'}
                </span>
                <h1 className="text-4xl font-bold tracking-tighter text-white">{topic.title}</h1>
              </div>

              <div className="relative w-full aspect-video rounded-2xl overflow-hidden mb-6 bg-white/5">
                {topic.imageUrl ? (
                  <>
                    <img className="object-cover w-full h-full opacity-60" alt={topic.title} src={topic.imageUrl} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <button className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-black hover:scale-110 transition-transform shadow-xl">
                        <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                          play_arrow
                        </span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center">
                    <span className="material-symbols-outlined text-5xl text-white/20">image</span>
                  </div>
                )}
              </div>

              <p className="text-neutral-400 text-sm leading-relaxed mb-8">{topic.conceptText}</p>

              <div className="space-y-3">
                {topic.videoUrl && (
                  <a
                    className="flex items-center justify-between group p-4 bg-white/5 hover:bg-white/10 transition-all rounded-2xl cursor-pointer"
                    href={topic.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-white">play_circle</span>
                      <span className="font-label text-[10px] uppercase tracking-widest font-semibold text-white">
                        Watch video
                      </span>
                    </div>
                    <span className="material-symbols-outlined text-sm opacity-0 group-hover:opacity-100 transition-opacity text-white">
                      arrow_forward
                    </span>
                  </a>
                )}
                {topic.audioUrl && (
                  <a
                    className="flex items-center justify-between group p-4 bg-white/5 hover:bg-white/10 transition-all rounded-2xl cursor-pointer"
                    href={topic.audioUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-white">headphones</span>
                      <span className="font-label text-[10px] uppercase tracking-widest font-semibold text-white">
                        Listen audio
                      </span>
                    </div>
                    <span className="material-symbols-outlined text-sm opacity-0 group-hover:opacity-100 transition-opacity text-white">
                      arrow_forward
                    </span>
                  </a>
                )}
              </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl">
              <h3 className="font-sans uppercase tracking-widest text-[10px] text-neutral-500 mb-4">Key Constraints</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-xs text-neutral-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.5)]"></span>
                  Sorted Array Requirement
                </li>
                <li className="flex items-center gap-3 text-xs text-neutral-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span>
                  O(log n) Complexity
                </li>
              </ul>
            </div>
          </section>

          {/* Right Column: Chat Area */}
          <section className="lg:col-span-7 flex flex-col gap-6">
            {/* Chat History */}
            <div className="flex-1 min-h-[450px] glass-panel rounded-3xl p-8 flex flex-col justify-end overflow-y-auto">
              <div className="space-y-6">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'assistant' ? 'items-start' : 'items-end justify-end'} gap-6`}>
                    {msg.role === 'assistant' && (
                      <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center flex-shrink-0 shadow-lg">
                        <span className="material-symbols-outlined text-black text-xl">psychology</span>
                      </div>
                    )}
                    <div className={`max-w-2xl ${msg.role === 'user' ? 'text-right' : ''}`}>
                      <p className={`text-lg leading-tight ${msg.role === 'assistant' ? 'text-white font-medium' : 'text-neutral-300'}`}>
                        {msg.content}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Area */}
            <div className="glass-panel p-6 rounded-3xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              <div className="relative">
                <textarea
                  className="w-full bg-white/5 border-none focus:ring-0 text-white placeholder-neutral-600 p-6 rounded-2xl resize-none mb-4 transition-all duration-300 text-lg"
                  placeholder="Ask your question..."
                  rows={3}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-[10px] uppercase tracking-widest font-bold rounded-full transition-all flex items-center gap-2"
                      onClick={() => recordProgress(true)}
                    >
                      <span className="material-symbols-outlined text-sm">check_circle</span>
                      Mark Correct
                    </button>
                    <button className="px-5 py-2.5 bg-white/5 hover:bg-white/15 text-neutral-400 hover:text-white text-[10px] uppercase tracking-widest font-bold rounded-full transition-all flex items-center gap-2"
                      onClick={() => recordProgress(false)}
                    >
                      <span className="material-symbols-outlined text-sm">help</span>
                      Still Confused
                    </button>
                    <button className="px-5 py-2.5 bg-transparent text-neutral-600 text-[10px] uppercase tracking-widest font-bold rounded-full border border-white/5 cursor-not-allowed flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm">mic</span>
                      Voice <span className="text-[8px] opacity-40 ml-1">(Soon)</span>
                    </button>
                  </div>
                  <button
                    className="bg-white text-black px-10 py-3.5 rounded-full font-bold uppercase tracking-widest text-xs hover:scale-[1.05] transition-all active:scale-95 flex items-center gap-2 shadow-xl disabled:opacity-50"
                    onClick={sendMessage}
                    disabled={loading || !input.trim()}
                  >
                    {loading ? 'Sending...' : 'Send'}
                    <span className="material-symbols-outlined text-sm">send</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Footer Status */}
            <div className="flex items-center justify-between px-6 text-neutral-500 font-sans uppercase tracking-[0.3em] text-[8px] opacity-60">
              <span>Socratic Method v4.2</span>
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                AI Engine Online
              </span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
