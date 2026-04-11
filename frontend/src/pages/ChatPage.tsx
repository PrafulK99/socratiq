import { useEffect, useMemo, useState } from 'react';
import { getSessions, createSession, saveSession } from '../lib/chatSession';
import type { ChatSession, ChatMessage } from '../lib/chatSession';
import { Sidebar } from '../components/Sidebar';
import type { RecentSession } from '../components/RecentSessions';

export function ChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeTopicId, setActiveTopicId] = useState('topic-3');
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loaded = getSessions();
    if (loaded.length === 0) {
      const starter = createSession('Binary Search');
      setSessions([starter]);
      setActiveSessionId(starter.id);
      setActiveTopicId('topic-1');
      setRecentSessions([
        {
          id: starter.id,
          title: starter.title,
          topic: starter.topic.toUpperCase(),
          createdAt: new Date(),
        }
      ]);
      return;
    }
    setSessions(loaded);
    setActiveSessionId(loaded[0].id);
    setActiveTopicId(getTopicId(loaded[0].topic));
    setRecentSessions(
      loaded.map((session, index) => ({
        id: session.id,
        title: session.title,
        topic: session.topic.toUpperCase(),
        createdAt: new Date(Date.now() - index * 60000),
      }))
    );
  }, []);

  const activeSession = sessions.find((s) => s.id === activeSessionId);
  const sidebarItems = useMemo(() => recentSessions, [recentSessions]);

  const lastAssistantMessage = useMemo(() => {
    if (!activeSession?.messages?.length) {
      return "Welcome to the Binary Search inquiry. I'm your Socratiq coach. What specific problem or concept would you like to explore today?";
    }
    const last = [...activeSession.messages].reverse().find((m) => m.role === 'assistant');
    return last?.content ?? "What specific problem or concept would you like to explore today?";
  }, [activeSession?.messages]);

  const handleNewChat = (topic: string) => {
    const newSession = createSession(topic);
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setActiveTopicId(getTopicId(topic));
    addRecentSession(newSession);
  };

  const handleSelectSession = (id: string) => {
    setActiveSessionId(id);
    const selected = sessions.find((session) => session.id === id);
    if (selected) {
      setActiveTopicId(getTopicId(selected.topic));
    }
  };

  const handleSelectTopic = (topicId: string) => {
    const topicLabel = topicIdToLabel(topicId);
    if (!topicLabel) return;
    handleNewChat(topicLabel);
  };

  function addRecentSession(session: ChatSession) {
    setRecentSessions((prev) => {
      const next: RecentSession = {
        id: session.id,
        title: session.title,
        topic: session.topic.toUpperCase(),
        createdAt: new Date(),
      };
      const filtered = prev.filter((item) => item.id !== session.id);
      return [next, ...filtered].slice(0, 8);
    });
  }

  function getTopicId(topic: string) {
    const normalized = topic.toLowerCase();
    if (normalized.includes('binary')) return 'topic-1';
    if (normalized.includes('merge')) return 'topic-2';
    if (normalized.includes('percentage')) return 'topic-3';
    if (normalized.includes('time') || normalized.includes('work')) return 'topic-4';
    return 'topic-1';
  }

  function topicIdToLabel(id: string) {
    switch (id) {
      case 'topic-1':
        return 'Binary Search';
      case 'topic-2':
        return 'Merge Sort';
      case 'topic-3':
        return 'Percentages';
      case 'topic-4':
        return 'Time & Work';
      default:
        return null;
    }
  }

  const sendMessage = async () => {
    if (!input.trim() || !activeSession) return;
    
    // Auto-update title if it's the first user message
    const isFirstUserMessage = activeSession.messages.filter((m) => m.role === 'user').length === 0;
    
    const userMsg: ChatMessage = { role: 'user', content: input };
    const updatedMsgs = [...activeSession.messages, userMsg];
    
    const updatedSession: ChatSession = { 
      ...activeSession, 
      messages: updatedMsgs,
      title: isFirstUserMessage ? input.slice(0, 30) + (input.length > 30 ? '...' : '') : activeSession.title
    };
    
    setSessions((prev) => prev.map((s) => s.id === updatedSession.id ? updatedSession : s));
    saveSession(updatedSession);
    setRecentSessions((prev) =>
      prev.map((item) =>
        item.id === updatedSession.id
          ? { ...item, title: updatedSession.title, topic: updatedSession.topic.toUpperCase() }
          : item
      )
    );
    
    const inputValue = input;
    setInput('');
    setLoading(true);

    try {
      console.log("Sending request...");
      const response = await fetch("http://localhost:5000/session/respond", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          sessionId: activeSession.id,
          question: activeSession.topic,
          userAnswer: inputValue,
          demoMode: true
        })
      });

      const data = await response.json();
      console.log("Response:", data);

      const finalSession: ChatSession = { 
        ...updatedSession, 
        messages: [...updatedMsgs, { role: 'assistant', content: data.message } as ChatMessage] 
      };
      
      setSessions((prev) => prev.map((s) => s.id === finalSession.id ? finalSession : s));
      saveSession(finalSession);
      
    } catch (err) {
      console.error(err);
      
      // Fallback response explicitly handled
      const fallbackSession: ChatSession = { 
        ...updatedSession, 
        messages: [...updatedMsgs, { role: 'assistant', content: "You're on the right track — what could you refine?" } as ChatMessage] 
      };
      setSessions((prev) => prev.map((s) => s.id === fallbackSession.id ? fallbackSession : s));
      saveSession(fallbackSession);
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-background min-h-screen flex">
      <Sidebar
        items={sidebarItems}
        activeId={activeSessionId}
        activeTopicId={activeTopicId}
        onSelect={handleSelectSession}
        onSelectTopic={handleSelectTopic}
      />

      <main className="flex-1 min-w-0 flex flex-col bg-surface relative overflow-hidden">
        <header className="sticky top-0 z-30 bg-surface/80 backdrop-blur-md flex flex-wrap justify-between items-center gap-4 px-6 sm:px-10 h-20 border-b border-white/5">
          <div className="flex items-center gap-3">
            <h2 className="text-lg sm:text-xl font-bold text-white">{activeSession?.topic ?? 'Binary Search inquiry'}</h2>
            <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-400 text-[10px] font-bold uppercase tracking-widest border border-indigo-500/30">
              Active Insight
            </span>
          </div>
          <div className="flex items-center gap-4 text-white/40">
            <button className="hover:text-white transition-colors" type="button">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="hover:text-white transition-colors" type="button">
              <span className="material-symbols-outlined">settings</span>
            </button>
            <button className="bg-white/10 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-white/20 transition-all" type="button">
              Upgrade
            </button>
          </div>
        </header>

        <div className="pt-6 sm:pt-10 h-full flex flex-col">
        <div className="flex-1 overflow-y-auto px-12 py-12 flex flex-col items-center justify-center space-y-12">
          <div className="max-w-4xl w-full grid grid-cols-12 gap-8 items-center">
            <div className="col-span-12 md:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 text-teal-400 text-xs font-bold uppercase tracking-widest border border-teal-500/20">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                  auto_awesome
                </span>
                Interactive Coaching
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight tracking-tight font-['Manrope']">
                Unlocking the logic of <span className="text-indigo-400 italic">Divide &amp; Conquer</span>.
              </h1>
              <div className="bg-surface-container-low p-8 rounded-2xl border border-white/5 shadow-2xl">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-teal-400 text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                      psychology
                    </span>
                  </div>
                  <p className="text-xl text-on-surface-variant leading-relaxed font-body">"{lastAssistantMessage}"</p>
                </div>
              </div>
            </div>
            <div className="hidden md:block col-span-5 relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/10 to-teal-400/10 rounded-3xl blur-3xl"></div>
              <div className="relative bg-surface-container-high rounded-3xl p-6 border border-white/10 shadow-xl aspect-square flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mb-4 border border-indigo-500/20">
                  <span className="material-symbols-outlined text-indigo-400 text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                    lightbulb
                  </span>
                </div>
                <h4 className="font-bold text-lg text-white mb-2 font-['Manrope']">Did you know?</h4>
                <p className="text-sm text-on-surface-variant/70">
                  Binary search reduces time complexity from <span className="font-mono text-indigo-400">O(n)</span> to{' '}
                  <span className="font-mono text-indigo-400">O(log n)</span>. Imagine finding a word in a 1,000,000 page book in just 20 steps.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 max-w-2xl">
            {[
              "Explain the 'middle' calculation",
              'Show me an iterative example',
              'When is it slower than linear search?'
            ].map((prompt) => (
              <button
                key={prompt}
                className="px-5 py-2.5 bg-surface-container-high hover:bg-surface-container-highest border border-white/5 rounded-full text-sm font-semibold text-on-surface-variant transition-all duration-300 flex items-center gap-2"
                type="button"
                onClick={() => setInput(prompt)}
              >
                <span className="material-symbols-outlined text-sm text-indigo-400">
                  {prompt.includes('iterative') ? 'code' : prompt.includes('slower') ? 'timer' : 'lightbulb'}
                </span>
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full bg-surface/80 backdrop-blur-md px-12 pb-10 pt-4">
          <div className="max-w-4xl mx-auto">
            <div className="relative group">
              <div className="absolute inset-0 bg-white/5 blur-xl rounded-full opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
              <div className="relative bg-surface-container-low border border-white/10 rounded-[2rem] flex items-center p-2 shadow-2xl transition-all group-focus-within:border-white/20">
                <textarea
                  className="flex-1 pl-6 pr-4 py-3 bg-transparent border-none text-white text-lg focus:ring-0 placeholder:text-white/20 resize-none no-scrollbar h-14 flex items-center"
                  placeholder="Message Socratiq..."
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                ></textarea>
                <button
                  className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center transition-all duration-300 hover:bg-white/90 active:scale-95 shrink-0 disabled:opacity-50"
                  type="button"
                  onClick={sendMessage}
                  disabled={loading || !input.trim() || !activeSession}
                >
                  {loading ? (
                    <span className="material-symbols-outlined font-bold animate-spin">sync</span>
                  ) : (
                    <span className="material-symbols-outlined font-bold">arrow_upward</span>
                  )}
                </button>
              </div>
            </div>
            <div className="mt-4 flex flex-col items-center">
              <p className="text-white/20 text-[10px] uppercase tracking-[0.2em] font-bold">
                Socratiq AI can make logical mistakes. Verify complex logic.
              </p>
            </div>
          </div>
        </div>

        <div className="absolute -top-64 -right-64 w-[32rem] h-[32rem] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute -bottom-64 -left-64 w-[32rem] h-[32rem] bg-teal-500/5 rounded-full blur-[120px] pointer-events-none"></div>
        </div>
      </main>
    </div>
  );
}
