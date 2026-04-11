import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { getSessions, createSession, saveSession } from '../lib/chatSession';
import type { ChatSession, ChatMessage } from '../lib/chatSession';
import { Sidebar } from '../components/Sidebar';
import type { RecentSession } from '../components/RecentSessions';

// ─── Text-to-Speech helpers (browser-native, zero dependencies) ─────────────

/** Strips markdown-style formatting so speech sounds natural */
function cleanForSpeech(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')       // bold
    .replace(/\*(.*?)\*/g, '$1')           // italic
    .replace(/[•●▸►]/g, '')               // bullets
    .replace(/\[([^\]]+)\]/g, '$1')        // brackets
    .replace(/#{1,6}\s?/g, '')             // headings
    .replace(/`([^`]+)`/g, '$1')           // inline code
    .replace(/\n{2,}/g, '. ')              // double newlines → pause
    .replace(/\n/g, '. ')                  // single newlines → pause
    .trim();
}

export function ChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeTopicId, setActiveTopicId] = useState('topic-3');
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);

  // ─── TTS State ──────────────────────────────────────────────────────────
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const speakingIdxRef = useRef<number | null>(null);

  /** Speak a message and track which bubble is active */
  const speakText = useCallback((text: string, msgIdx?: number) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanForSpeech(text));
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.lang = 'en-US';

    const idx = msgIdx ?? null;
    setSpeakingIdx(idx);
    speakingIdxRef.current = idx;

    utterance.onend = () => { setSpeakingIdx(null); speakingIdxRef.current = null; };
    utterance.onerror = () => { setSpeakingIdx(null); speakingIdxRef.current = null; };

    window.speechSynthesis.speak(utterance);
  }, []);

  const stopSpeech = useCallback(() => {
    window.speechSynthesis.cancel();
    setSpeakingIdx(null);
    speakingIdxRef.current = null;
  }, []);

  // Stop speech when switching sessions
  useEffect(() => { stopSpeech(); }, [activeSessionId, stopSpeech]);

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
      return `Hey there! 👋 I'm your Socratiq coach. Ready to explore ${activeSession?.topic || 'a new topic'}? Just type your first message and let's get started!`;
    }
    const last = [...activeSession.messages].reverse().find((m) => m.role === 'assistant');
    return last?.content ?? "What would you like to explore? I'm here to guide you through it step by step!";
  }, [activeSession?.messages, activeSession?.topic]);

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
    if (normalized.includes('two pointer') || normalized.includes('2 pointer')) return 'topic-2';
    if (normalized.includes('sliding')) return 'topic-3';
    if (normalized.includes('merge')) return 'topic-4';
    if (normalized.includes('percentage')) return 'topic-5';
    if (normalized.includes('time') || normalized.includes('work')) return 'topic-6';
    return 'topic-1';
  }

  function topicIdToLabel(id: string) {
    switch (id) {
      case 'topic-1':
        return 'Binary Search';
      case 'topic-2':
        return 'Two Pointers';
      case 'topic-3':
        return 'Sliding Window';
      case 'topic-4':
        return 'Merge Sort';
      case 'topic-5':
        return 'Percentages';
      case 'topic-6':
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
    setIsThinking(true);

    try {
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

      const assistantMsg = data.message as string;
      const finalSession: ChatSession = { 
        ...updatedSession, 
        messages: [...updatedMsgs, { role: 'assistant', content: assistantMsg } as ChatMessage] 
      };
      
      setSessions((prev) => prev.map((s) => s.id === finalSession.id ? finalSession : s));
      saveSession(finalSession);

      // Auto-play voice when voice mode is enabled
      if (voiceEnabled) {
        speakText(assistantMsg, updatedMsgs.length); // index of the new assistant message
      }
      
    } catch (err) {
      console.error(err);
      
      // Fallback response
      const fallbackSession: ChatSession = { 
        ...updatedSession, 
        messages: [...updatedMsgs, { role: 'assistant', content: "You're on the right track. What could you refine?" } as ChatMessage] 
      };
      setSessions((prev) => prev.map((s) => s.id === fallbackSession.id ? fallbackSession : s));
      saveSession(fallbackSession);
      
    } finally {
      setLoading(false);
      setIsThinking(false);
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
            {/* Voice toggle */}
            <button
              onClick={() => { setVoiceEnabled((v) => !v); if (voiceEnabled) stopSpeech(); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                voiceEnabled
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30'
                  : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10 hover:text-white/70'
              }`}
              type="button"
              title={voiceEnabled ? 'Voice auto-play ON — click to turn off' : 'Voice auto-play OFF — click to turn on'}
            >
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: voiceEnabled ? "'FILL' 1" : undefined }}>
                {voiceEnabled ? 'volume_up' : 'volume_off'}
              </span>
              {voiceEnabled ? 'Voice ON' : 'Voice OFF'}
            </button>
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
          <div className="flex-1 overflow-y-auto px-6 sm:px-12 py-8 flex flex-col items-center justify-start space-y-6">
            {activeSession && activeSession.messages.length === 0 ? (
              <div className="max-w-4xl w-full grid grid-cols-12 gap-8 items-center">
                <div className="col-span-12 md:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 text-teal-400 text-xs font-bold uppercase tracking-widest border border-teal-500/20">
                    <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                      auto_awesome
                    </span>
                    Interactive Coaching
                  </div>
                  <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight tracking-tight">
                    Let's master <span className="text-indigo-400 italic">{activeSession?.topic || 'algorithms'}</span> together.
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
              </div>
            ) : (
              <div className="w-full max-w-2xl space-y-8">
                {activeSession?.messages.map((msg, idx) => (
                  <div key={idx} className={`animate-fadeIn flex gap-4 ${msg.role === 'assistant' ? 'items-start' : 'items-end justify-end'}`}>
                    {msg.role === 'assistant' && (
                      <div className="w-8 h-8 flex-shrink-0 bg-emerald-700 rounded-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-sm text-white">psychology</span>
                      </div>
                    )}
                    <div className={`max-w-xl rounded-3xl ${
                      msg.role === 'user' 
                        ? 'px-5 py-3 bg-surface-container-high text-neutral-200 rounded-tr-sm'
                        : 'bg-blue-900/30 border border-blue-500/30 rounded-xl text-blue-100'
                    }`}>
                      {msg.role === 'assistant' ? (
                        <div className="group relative">
                          <div className="px-5 py-3 whitespace-pre-line">{msg.content}</div>
                          {/* TTS speaker button — appears on hover or when speaking */}
                          <div className={`flex items-center gap-1 px-3 pb-2 pt-0 transition-opacity duration-200 ${
                            speakingIdx === idx ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                          }`}>
                            <button
                              onClick={() => speakingIdx === idx ? stopSpeech() : speakText(msg.content, idx)}
                              className={`flex items-center gap-1 text-[11px] font-medium rounded-md px-2 py-1 transition-all ${
                                speakingIdx === idx
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : 'text-blue-300/60 hover:text-blue-200 hover:bg-white/5'
                              }`}
                              title={speakingIdx === idx ? 'Stop speaking' : 'Play explanation'}
                              type="button"
                            >
                              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: speakingIdx === idx ? "'FILL' 1" : undefined }}>
                                {speakingIdx === idx ? 'stop_circle' : 'volume_up'}
                              </span>
                              {speakingIdx === idx ? 'Stop' : 'Listen'}
                            </button>
                            {speakingIdx === idx && (
                              <span className="flex gap-0.5 ml-1">
                                <span className="w-1 h-3 bg-emerald-400 rounded-full animate-pulse" />
                                <span className="w-1 h-4 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                                <span className="w-1 h-2 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                                <span className="w-1 h-3 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '100ms' }} />
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="px-5 py-3">{msg.content}</div>
                      )}
                    </div>
                  </div>
                ))}
                {isThinking && (
                  <div className="animate-fadeIn flex gap-4 items-start">
                    <div className="w-8 h-8 flex-shrink-0 bg-emerald-700 rounded-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-sm text-white">psychology</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400 text-sm bg-surface-container-low border border-white/10 px-4 py-2 rounded-xl">
                      <span>Socratiq is thinking</span>
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                        <span
                          className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: '150ms' }}
                        ></span>
                        <span
                          className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: '300ms' }}
                        ></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="sticky bottom-0 bg-surface border-t border-white/5 p-6">
            <div className="max-w-2xl mx-auto">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="What would you like to explore?"
                  className="flex-1 bg-surface-container-high border border-white/10 rounded-full px-6 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-white/30 transition-all"
                />
                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-full font-bold transition-all active:scale-95"
                >
                  <span className="material-symbols-outlined">send</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
