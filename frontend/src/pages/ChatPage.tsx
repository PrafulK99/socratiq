import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSessions, createSession, saveSession } from '../lib/chatSession';
import type { ChatSession, ChatMessage } from '../lib/chatSession';
import { ChatSidebar } from '../components/ChatSidebar';
import { useAuth } from '../context/AuthContext';
import type { RecentSession } from '../components/RecentSessions';
import { TopicKickoff } from '../components/TopicKickoff';
import {
  getTopicMetaByLabel,
  getTopicMetaByRouteId,
} from '../lib/topicCatalog';
import { apiFetch } from '../lib/api';
import { getProgressByUser, computeMetrics, recordProgress, evaluateAnswerCorrectness, countHintRequests } from '../services/progressApi';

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
  const navigate = useNavigate();
  const { topicId: routeTopicId } = useParams();
  const { user, signOut } = useAuth();
  
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeTopicId, setActiveTopicId] = useState('binary-search');
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [showKickoff, setShowKickoff] = useState(true);

  // ─── TTS State ──────────────────────────────────────────────────────────
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const speakingIdxRef = useRef<number | null>(null);

  // ─── Progress Metrics State ──────────────────────────────────────────────
  const [metrics, setMetrics] = useState({
    conceptualDepth: 0,
    implementationSkill: 0,
    criticalReasoning: 0,
  });

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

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
  useEffect(() => { setShowKickoff(true); }, [activeSessionId]);

  // ─── Fetch Progress Metrics ─────────────────────────────────────────────
  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const fetchMetrics = async () => {
      try {
        const records = await getProgressByUser(user.id);
        const computed = computeMetrics(records);
        setMetrics(computed);
      } catch (err) {
        console.error('Failed to load metrics:', err);
        setMetrics({
          conceptualDepth: 0,
          implementationSkill: 0,
          criticalReasoning: 0,
        });
      }
    };

    fetchMetrics();
  }, [user?.id]);

  useEffect(() => {
    const loaded = getSessions();
    const routeMeta = getTopicMetaByRouteId(routeTopicId);
    const normalizedRouteLabel = routeMeta?.label?.toLowerCase() ?? null;

    let nextSessions = loaded;
    let nextActive: ChatSession | null = null;

    if (normalizedRouteLabel) {
      nextActive = loaded.find((s) => s.topic.toLowerCase() === normalizedRouteLabel) ?? null;
      if (!nextActive) {
        nextActive = createSession(routeMeta!.label);
        nextSessions = [nextActive, ...loaded];
      }
    } else if (loaded.length === 0) {
      nextActive = createSession('Binary Search');
      nextSessions = [nextActive];
    } else {
      nextActive = loaded[0];
    }

    setSessions(nextSessions);
    setActiveSessionId(nextActive?.id ?? null);
    setActiveTopicId(getTopicMetaByLabel(nextActive?.topic ?? null)?.key ?? 'binary-search');
    setRecentSessions(
      nextSessions.map((session, index) => ({
        id: session.id,
        title: session.title,
        topic: session.topic.toUpperCase(),
        createdAt: new Date(Date.now() - index * 60000),
      }))
    );
  }, [routeTopicId]);

  const activeSession = sessions.find((s) => s.id === activeSessionId);
  const activeTopicMeta = useMemo(() => getTopicMetaByLabel(activeSession?.topic ?? null), [activeSession?.topic]);

  const handleSelectSession = (id: string) => {
    setActiveSessionId(id);
    const selected = sessions.find((session) => session.id === id);
    if (selected) {
      setActiveTopicId(getTopicMetaByLabel(selected.topic)?.key ?? 'binary-search');
    }
  };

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
      const data = await apiFetch<{ message: string }>('/session/respond', {
        method: 'POST',
        body: JSON.stringify({
          sessionId: activeSession.id,
          question: activeSession.topic,
          userAnswer: inputValue,
        }),
      });

      const assistantMsg = data.message;
      const finalSession: ChatSession = { 
        ...updatedSession, 
        messages: [...updatedMsgs, { role: 'assistant', content: assistantMsg } as ChatMessage] 
      };
      
      setSessions((prev) => prev.map((s) => s.id === finalSession.id ? finalSession : s));
      saveSession(finalSession);

      // ─── Record Progress ─────────────────────────────────────────────────────
      // Evaluate correctness from AI feedback
      const isCorrect = evaluateAnswerCorrectness(assistantMsg);
      const hintLevel = countHintRequests(inputValue);

      // Record progress after each exchange
      if (user?.id) {
        await recordProgress({
          sessionId: activeSession.id,
          topic: activeSession.topic,
          mode: 'Socratiq',
          isCorrect,
          hintLevel,
          difficulty: 'medium', // Could enhance with actual difficulty tracking
        });

        // Refetch metrics to update right panel in real-time
        try {
          const updatedRecords = await getProgressByUser(user.id);
          const updatedMetrics = computeMetrics(updatedRecords);
          setMetrics(updatedMetrics);
        } catch (err) {
          console.error('Failed to update metrics:', err);
        }
      }

      // Auto-play voice when voice mode is enabled
      if (voiceEnabled) {
        speakText(assistantMsg, updatedMsgs.length); // index of the new assistant message
      }
      
    } catch (err) {
      console.error(err);
      
      // Fallback response
      const fallbackSession: ChatSession = { 
        ...updatedSession, 
        messages: [
          ...updatedMsgs,
          {
            role: 'assistant',
            content:
              "I couldn't reach the backend just now, so I can't generate a proper reply. Make sure the API is running (default `http://localhost:5000`) and try again.",
          } as ChatMessage,
        ],
      };
      setSessions((prev) => prev.map((s) => s.id === fallbackSession.id ? fallbackSession : s));
      saveSession(fallbackSession);
      
    } finally {
      setLoading(false);
      setIsThinking(false);
    }
  };

  return (
    <div className="flex h-screen w-full relative z-10 p-4 gap-4 bg-black overflow-hidden" style={{ color: '#e2e2e2' }}>
      {/* Left Sidebar */}
      <ChatSidebar
        sessions={recentSessions}
        activeSessionId={activeSessionId}
        activeTopicId={activeTopicId}
        onSelectSession={handleSelectSession}
      />

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col glass-panel rounded-xl overflow-hidden relative">
        {/* Header */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 shrink-0">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => navigate(-1)}
              className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-all border border-white/5"
              title="Go back"
            >
              <span className="material-symbols-outlined text-white text-lg">arrow_back</span>
            </button>
            <div>
              <h2 className="text-[10px] uppercase tracking-[0.2em] text-white/40 mb-1">Active Session</h2>
              <p className="text-base font-bold text-white leading-none">{activeSession?.topic || 'Chat'}</p>
            </div>
          </div>
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3 px-5 py-2 bg-white/5 rounded-full border border-white/10">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
              <span className="text-[10px] uppercase tracking-[0.1em] font-black text-white">Context: 84%</span>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => { setVoiceEnabled((v) => !v); if (voiceEnabled) stopSpeech(); }}
                className={`material-symbols-outlined transition-all text-xl ${voiceEnabled ? 'text-white' : 'text-white/40 hover:text-white'}`}
                title={voiceEnabled ? 'Voice on' : 'Voice off'}
              >
                {voiceEnabled ? 'volume_up' : 'volume_off'}
              </button>
              <button className="material-symbols-outlined text-white/40 hover:text-white transition-all text-xl">
                bolt
              </button>
            </div>
          </div>
        </header>

        {/* Chat Content */}
        <div className="flex-1 overflow-y-auto p-10 space-y-8 hide-scrollbar">
          {!activeSession ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-6 rounded-xl bg-white/10 flex items-center justify-center border border-white/10">
                  <span className="material-symbols-outlined text-3xl text-white/40" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                </div>
                <h2 className="text-2xl font-bold mb-4 text-white">Ready to Learn?</h2>
                <p className="text-white/50">Select a topic or start a new conversation</p>
              </div>
            </div>
          ) : (
            <>
              {showKickoff && activeTopicMeta && (
                <TopicKickoff meta={activeTopicMeta} onDismiss={() => setShowKickoff(false)} />
              )}
              {activeSession?.messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-6 ${msg.role === 'user' ? 'max-w-2xl ml-auto flex-row-reverse' : 'max-w-3xl'}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-11 h-11 rounded-xl bg-white/10 flex-shrink-0 flex items-center justify-center border border-white/10 overflow-hidden backdrop-blur-md">
                      <span className="material-symbols-outlined text-sm text-white/60" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                    </div>
                  )}
                  <div>
                    <div className={msg.role === 'user' ? 'chat-bubble-user px-8 py-6' : 'chat-bubble-ai px-8 py-6 shadow-2xl'}>
                      <div className={`whitespace-pre-line leading-relaxed text-sm md:text-base break-words ${msg.role === 'user' ? 'text-black' : 'text-white/90'}`}>
                        {msg.content}
                      </div>
                    </div>
                    {msg.role === 'assistant' && (
                      <button
                        onClick={() => speakingIdx === idx ? stopSpeech() : speakText(msg.content, idx)}
                        className="mt-2 text-xs font-bold text-white/40 hover:text-white/70 transition-colors flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-sm">
                          {speakingIdx === idx ? 'stop_circle' : 'volume_up'}
                        </span>
                        {speakingIdx === idx ? 'Stop' : 'Listen'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {isThinking && (
                <div className="flex gap-6 max-w-3xl">
                  <div className="w-11 h-11 rounded-xl bg-white/10 flex-shrink-0 flex items-center justify-center border border-white/10">
                    <span className="material-symbols-outlined text-sm text-white/60" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                  </div>
                  <div className="flex items-center gap-2 px-8 py-6 chat-bubble-ai">
                    <span className="text-sm text-white/70">Analyzing your response</span>
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="px-10 pb-10 pt-4">
          <div className="relative group">
            <div className="absolute -inset-1 bg-white/10 blur-2xl rounded-full opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"></div>
            <div className="relative flex items-center bg-white/5 backdrop-blur-3xl rounded-full border border-white/20 px-8 py-5 shadow-2xl">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Ask about the pivot logic..."
                disabled={loading}
                className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder:text-white/30 text-base outline-none"
              />
              <div className="flex items-center gap-6">
                <button className="material-symbols-outlined text-white/40 hover:text-white transition-all">
                  attach_file
                </button>
                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  className="w-10 h-10 rounded-full bg-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-black text-xl font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                </button>
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-center gap-12">
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-bold">Socratiq v2.4</span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-bold">Latency: 12ms</span>
          </div>
        </div>
      </main>

      {/* Right Panel - Cognitive Mastery */}
      <aside className="w-80 glass-panel rounded-xl flex flex-col p-8 overflow-y-auto hide-scrollbar">
        <h3 className="text-[10px] uppercase tracking-[0.3em] font-black text-white mb-10">Cognitive Mastery</h3>
        
        {/* Progress Section */}
        <section className="space-y-10 mb-14">
          <div className="group">
            <div className="flex justify-between mb-3 items-end">
              <span className="text-[10px] uppercase tracking-widest text-white/50 font-bold">Conceptual Depth</span>
              <span className="text-sm text-white font-black">{metrics.conceptualDepth}%</span>
            </div>
            <div className="h-[3px] w-full bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-white progress-glow transition-all duration-1000" style={{ width: `${metrics.conceptualDepth}%` }}></div>
            </div>
          </div>
          <div className="group">
            <div className="flex justify-between mb-3 items-end">
              <span className="text-[10px] uppercase tracking-widest text-white/50 font-bold">Implementation Skill</span>
              <span className="text-sm text-white font-black">{metrics.implementationSkill}%</span>
            </div>
            <div className="h-[3px] w-full bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-white progress-glow transition-all duration-1000" style={{ width: `${metrics.implementationSkill}%` }}></div>
            </div>
          </div>
          <div className="group">
            <div className="flex justify-between mb-3 items-end">
              <span className="text-[10px] uppercase tracking-widest text-white/50 font-bold">Critical Reasoning</span>
              <span className="text-sm text-white font-black">{metrics.criticalReasoning}%</span>
            </div>
            <div className="h-[3px] w-full bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-white progress-glow transition-all duration-1000" style={{ width: `${metrics.criticalReasoning}%` }}></div>
            </div>
          </div>
        </section>

        {/* Milestones Card */}
        <section className="mb-14">
          <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/30 mb-5 px-1">Target Milestone</h4>
          <div className="p-6 bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm">
            <p className="text-xs text-white font-bold mb-2">Rotated Search Implementation</p>
            <p className="text-[11px] text-white/50 leading-relaxed font-medium">Demonstrate O(log n) complexity on edge cases.</p>
          </div>
        </section>

        {/* Timeline */}
        <section className="mb-14 px-1">
          <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/30 mb-6">Historical Context</h4>
          <div className="relative pl-6 border-l border-white/10 space-y-8">
            <div className="relative">
              <div className="absolute -left-[31px] top-1.5 w-3 h-3 bg-white rounded-full shadow-[0_0_10px_white]"></div>
              <p className="text-xs text-white font-bold">Linear to Logarithmic</p>
              <p className="text-[10px] text-white/40 mt-1 leading-relaxed">Fundamental shift in 1950s theory.</p>
            </div>
            <div className="relative opacity-50">
              <div className="absolute -left-[31px] top-1.5 w-3 h-3 bg-white/20 rounded-full border border-white/40"></div>
              <p className="text-xs text-white/80 font-bold">The Binary Search Tree</p>
              <p className="text-[10px] text-white/40 mt-1 leading-relaxed">Dynamic hierarchical indices.</p>
            </div>
          </div>
        </section>

        {/* Footer Action */}
        <div className="mt-auto">
          <button 
            onClick={handleLogout}
            className="w-full py-4 rounded-xl flex items-center justify-center gap-3 text-white border border-white/10 bg-white/5 hover:bg-white hover:text-black transition-all duration-500 group overflow-hidden relative"
          >
            <span className="material-symbols-outlined text-sm group-hover:scale-110 transition-transform relative z-10">logout</span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] relative z-10">Terminate Session</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
