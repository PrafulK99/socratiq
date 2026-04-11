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
    <div className="bg-gradient-to-b from-surface via-surface-container-low to-surface text-on-background min-h-screen flex">
      <Sidebar
        items={sidebarItems}
        activeId={activeSessionId}
        activeTopicId={activeTopicId}
        onSelect={handleSelectSession}
        onSelectTopic={handleSelectTopic}
      />

      <main className="flex-1 min-w-0 flex flex-col bg-gradient-to-b from-surface via-surface-container-low to-surface relative overflow-hidden">
        <header className="sticky top-0 z-30 bg-gradient-to-b from-surface/90 to-surface/70 backdrop-blur-xl flex flex-wrap justify-between items-center gap-4 px-6 sm:px-10 h-20 border-b border-primary/10 shadow-lg">
          <div className="flex items-center gap-4">
            <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight">{activeSession?.topic ?? 'Binary Search'}</h2>
            <span className="px-3 py-1.5 rounded-full bg-gradient-to-r from-primary/20 to-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest border border-primary/30 hover:border-primary/50 transition-all">
              <span className="material-symbols-outlined inline text-sm align-text-bottom mr-1" style={{ fontVariationSettings: "'FILL' 1" }}>
                auto_awesome
              </span>
              Active
            </span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Voice toggle */}
            <button
              onClick={() => { setVoiceEnabled((v) => !v); if (voiceEnabled) stopSpeech(); }}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all duration-300 border ${
                voiceEnabled
                  ? 'bg-gradient-to-r from-emerald-500/20 to-emerald-500/10 text-emerald-300 border-emerald-500/40 shadow-lg shadow-emerald-500/10 hover:border-emerald-500/60'
                  : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:text-white/80 hover:border-white/20'
              }`}
              type="button"
              title={voiceEnabled ? 'Voice auto-play ON — click to turn off' : 'Voice auto-play OFF — click to turn on'}
            >
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: voiceEnabled ? "'FILL' 1" : undefined }}>
                {voiceEnabled ? 'volume_up' : 'volume_off'}
              </span>
              <span className="hidden sm:inline">{voiceEnabled ? 'Voice ON' : 'Voice OFF'}</span>
            </button>
            <button className="text-white/50 hover:text-white transition-colors duration-300" type="button" title="Notifications">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="text-white/50 hover:text-white transition-colors duration-300" type="button" title="Settings">
              <span className="material-symbols-outlined">settings</span>
            </button>
            <button className="hidden sm:flex bg-gradient-to-r from-primary/60 to-primary/40 text-white px-4 py-2 rounded-lg text-xs font-bold hover:from-primary/80 hover:to-primary/60 transition-all duration-300 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30" type="button">
              Upgrade
            </button>
          </div>
        </header>

        <div className="pt-6 sm:pt-10 h-full flex flex-col relative">
          {/* Animated background elements */}
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/8 rounded-full blur-3xl pointer-events-none animate-pulse" style={{ animationDuration: '4s' }}></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary-fixed-dim/5 rounded-full blur-3xl pointer-events-none animate-pulse" style={{ animationDuration: '6s' }}></div>

          <div className="flex-1 overflow-y-auto px-6 sm:px-12 py-8 flex flex-col items-center justify-start space-y-6 relative z-10">
            {activeSession && activeSession.messages.length === 0 ? (
              <div className="max-w-4xl w-full space-y-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/15 to-primary/5 text-primary text-xs font-bold uppercase tracking-widest border border-primary/30 hover:border-primary/50 transition-all">
                  <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                    auto_awesome
                  </span>
                  Interactive Learning
                </div>
                <h1 className="text-5xl md:text-6xl font-black text-white leading-tight tracking-tight">
                  Let's master <span className="bg-gradient-to-r from-primary via-primary to-primary/80 bg-clip-text text-transparent">{activeSession?.topic || 'algorithms'}</span>
                </h1>
                <div className="bg-gradient-to-br from-surface-container-high/80 via-surface-container to-surface-container-low p-8 sm:p-10 rounded-2xl border border-primary/20 shadow-2xl shadow-primary/10 hover:shadow-2xl hover:shadow-primary/15 transition-all duration-500 backdrop-blur-sm">
                  <div className="flex gap-4 sm:gap-6">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center flex-shrink-0 border border-primary/30">
                      <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                        psychology
                      </span>
                    </div>
                    <p className="text-lg sm:text-xl text-on-surface-variant/90 leading-relaxed font-medium">"{lastAssistantMessage}"</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full max-w-2xl space-y-6 sm:space-y-8">
                {activeSession?.messages.map((msg, idx) => (
                  <div key={idx} className={`animate-fadeIn flex gap-3 sm:gap-4 ${msg.role === 'assistant' ? 'items-start' : 'items-end justify-end'}`}>
                    {msg.role === 'assistant' && (
                      <div className="w-9 h-9 flex-shrink-0 bg-gradient-to-br from-primary/40 to-primary/20 rounded-full flex items-center justify-center border border-primary/30 shadow-lg shadow-primary/10">
                        <span className="material-symbols-outlined text-base text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                      </div>
                    )}
                    <div className={`max-w-xl rounded-2xl transition-all duration-300 ${
                      msg.role === 'user' 
                        ? 'px-5 sm:px-6 py-3 sm:py-4 bg-gradient-to-br from-primary/30 to-primary/15 text-white rounded-br-sm border border-primary/40 shadow-lg shadow-primary/10 hover:shadow-xl hover:shadow-primary/15'
                        : 'px-5 sm:px-6 py-3 sm:py-4 bg-gradient-to-br from-surface-container-high/60 to-surface-container/80 border border-primary/15 text-on-surface-variant/95 shadow-lg hover:shadow-xl transition-all'
                    }`}>
                      {msg.role === 'assistant' ? (
                        <div className="group relative">
                          <div className="whitespace-pre-line leading-relaxed">{msg.content}</div>
                          {/* TTS speaker button — appears on hover or when speaking */}
                          <div className={`flex items-center gap-1.5 pt-2 transition-opacity duration-200 ${
                            speakingIdx === idx ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                          }`}>
                            <button
                              onClick={() => speakingIdx === idx ? stopSpeech() : speakText(msg.content, idx)}
                              className={`flex items-center gap-1 text-[11px] font-medium rounded-md px-2.5 py-1.5 transition-all duration-300 border ${
                                speakingIdx === idx
                                  ? 'bg-gradient-to-r from-emerald-500/30 to-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-md shadow-emerald-500/10'
                                  : 'text-on-surface-variant/70 hover:text-on-surface-variant/90 hover:bg-white/8 border-white/10'
                              }`}
                              title={speakingIdx === idx ? 'Stop speaking' : 'Listen to explanation'}
                              type="button"
                            >
                              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: speakingIdx === idx ? "'FILL' 1" : undefined }}>
                                {speakingIdx === idx ? 'stop_circle' : 'volume_up'}
                              </span>
                              {speakingIdx === idx ? 'Stop' : 'Listen'}
                            </button>
                            {speakingIdx === idx && (
                              <span className="flex gap-0.5 ml-0.5">
                                <span className="w-1 h-2.5 bg-emerald-400 rounded-full animate-pulse" />
                                <span className="w-1 h-3.5 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                                <span className="w-1 h-2 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                                <span className="w-1 h-2.5 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '100ms' }} />
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="leading-relaxed">{msg.content}</div>
                      )}
                    </div>
                  </div>
                ))}
                {isThinking && (
                  <div className="animate-fadeIn flex gap-3 sm:gap-4 items-start">
                    <div className="w-9 h-9 flex-shrink-0 bg-gradient-to-br from-primary/40 to-primary/20 rounded-full flex items-center justify-center border border-primary/30 shadow-lg shadow-primary/10">
                      <span className="material-symbols-outlined text-base text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                    </div>
                    <div className="flex items-center gap-2 text-on-surface-variant/80 text-sm bg-gradient-to-br from-surface-container-high/60 to-surface-container/80 border border-primary/15 px-5 sm:px-6 py-3 rounded-2xl shadow-lg">
                      <span className="font-medium">Socratiq is thinking</span>
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-on-surface-variant/60 rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-on-surface-variant/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-1.5 h-1.5 bg-on-surface-variant/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="sticky bottom-0 z-20 bg-gradient-to-t from-surface via-surface to-transparent border-t border-primary/10 p-6 sm:p-8 backdrop-blur-sm">
            <div className="max-w-2xl mx-auto">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="What would you like to explore?"
                  className="flex-1 bg-gradient-to-br from-surface-container-high/60 to-surface-container/80 border border-primary/20 rounded-full px-6 py-3 sm:py-4 text-white placeholder:text-white/40 focus:outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition-all duration-300 shadow-lg hover:shadow-xl hover:border-primary/30"
                />
                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  className="bg-gradient-to-r from-primary via-primary to-primary/80 hover:from-primary/90 hover:via-primary/90 hover:to-primary/70 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 sm:px-8 py-3 sm:py-4 rounded-full font-bold transition-all duration-300 active:scale-95 shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40"
                >
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                </button>
              </div>
              <p className="text-xs text-on-surface-variant/50 mt-3 text-center">Press Enter or click Send to continue the conversation</p>
            </div>
          </div>
        </div>
      </main>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
