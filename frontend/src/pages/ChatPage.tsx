import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSessions, createSession, createFreeChat, saveSession } from '../lib/chatSession';
import type { ChatSession, ChatMessage } from '../lib/chatSession';
import { ChatSidebar } from '../components/ChatSidebar';
import { useAuth } from '../context/AuthContext';
import type { RecentSession } from '../components/RecentSessions';
import { TopicKickoff } from '../components/TopicKickoff';
import {
  getTopicMetaByLabel,
  getTopicMetaByRouteId,
  detectTopicFromMessage,
} from '../lib/topicCatalog';
import { apiFetch } from '../lib/api';
import { getProgressByUser, computeMetrics, recordProgress, evaluateAnswerCorrectness, countHintRequests } from '../services/progressApi';

// ─── Text-to-Speech helpers (browser-native, zero dependencies) ──────────────────

/** Strips markdown-style formatting so speech sounds natural */
function cleanForSpeech(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')       // bold
    .replace(/\*(.*?)\*/g, '$1')           // italic
    .replace(/[•▪▸►]/g, '')               // bullets
    .replace(/\[([^\]]+)\]/g, '$1')        // brackets
    .replace(/#{1,6}\s?/g, '')             // headings
    .replace(/`([^`]+)`/g, '$1')           // inline code
    .replace(/\n{2,}/g, '. ')              // double newlines → pause
    .replace(/\n/g, '. ')                  // single newlines → pause
    .trim();
}

interface DashboardTopicStat {
  topic: string;
  attempts: number;
  correct: number;
  accuracy: number;
}

interface StudentDashboardSnapshot {
  totalAttempts: number;
  totalCorrect: number;
  readinessScore: number;
  strengths: string[];
  weakTopics: string[];
  topics: DashboardTopicStat[];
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

  // ─── TTS State ─────────────────────────────────────────────────────────────────
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const speakingIdxRef = useRef<number | null>(null);

  // ─── Progress Metrics State ────────────────────────────────────────────────────
  const [metrics, setMetrics] = useState({
    conceptualDepth: 0,
    implementationSkill: 0,
    criticalReasoning: 0,
  });
  const [dashboardSnapshot, setDashboardSnapshot] = useState<StudentDashboardSnapshot | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const handleCreateNewChat = (topicLabel: string) => {
    const newSession = createSession(topicLabel);
    setSessions((prev) => [newSession, ...prev]);
    saveSession(newSession);
    setActiveSessionId(newSession.id);
    setActiveTopicId(getTopicMetaByLabel(topicLabel)?.key ?? 'binary-search');
    setRecentSessions((prev) => [
      {
        id: newSession.id,
        title: newSession.title,
        topic: newSession.topic!.toUpperCase(),
        createdAt: new Date(),
      },
      ...prev,
    ]);
  };

  const handleCreateFreeChat = () => {
    const newSession = createFreeChat();
    setSessions((prev) => [newSession, ...prev]);
    saveSession(newSession);
    setActiveSessionId(newSession.id);
    setActiveTopicId('binary-search');
    setRecentSessions((prev) => [
      {
        id: newSession.id,
        title: newSession.title,
        topic: 'FREE CHAT',
        createdAt: new Date(),
      },
      ...prev,
    ]);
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

  // Auto-scroll to latest message smoothly
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [activeSession?.messages]);

  // ─── Fetch Progress Metrics ────────────────────────────────────────────────────
  const refreshCognitiveInsights = useCallback(async () => {
    if (!user?.id) {
      return;
    }

    try {
      const [records, dashboard] = await Promise.all([
        getProgressByUser(user.id),
        apiFetch<StudentDashboardSnapshot>('/dashboard/student'),
      ]);

      const computed = computeMetrics(records);
      let nextMetrics = computed;

      if (
        computed.conceptualDepth === 0 &&
        computed.implementationSkill === 0 &&
        computed.criticalReasoning === 0 &&
        dashboard.totalAttempts > 0
      ) {
        const avgTopicAccuracy =
          dashboard.topics.length > 0
            ? Math.round(
                (dashboard.topics.reduce((sum, t) => sum + Math.round(t.accuracy * 100), 0) /
                  dashboard.topics.length)
              )
            : dashboard.readinessScore;

        nextMetrics = {
          conceptualDepth: dashboard.readinessScore,
          implementationSkill: avgTopicAccuracy,
          criticalReasoning: Math.max(
            0,
            Math.min(100, dashboard.readinessScore - dashboard.weakTopics.length * 5 + dashboard.strengths.length * 3)
          ),
        };
      }

      setMetrics(nextMetrics);
      setDashboardSnapshot(dashboard);
    } catch (err) {
      console.error('Failed to load metrics:', err);
      setMetrics({
        conceptualDepth: 0,
        implementationSkill: 0,
        criticalReasoning: 0,
      });
      setDashboardSnapshot(null);
    }
  }, [user?.id]);

  useEffect(() => {
    refreshCognitiveInsights();
  }, [refreshCognitiveInsights]);

  useEffect(() => {
    const loaded = getSessions();
    const routeMeta = getTopicMetaByRouteId(routeTopicId);
    const normalizedRouteLabel = routeMeta?.label?.toLowerCase() ?? null;

    let nextSessions = loaded;
    let nextActive: ChatSession | null = null;

    if (normalizedRouteLabel) {
      nextActive = loaded.find((s) => s.topic?.toLowerCase() === normalizedRouteLabel) ?? null;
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
        topic: session.topic ? session.topic.toUpperCase() : 'FREE CHAT',
        createdAt: new Date(Date.now() - index * 60000),
      }))
    );
  }, [routeTopicId]);

  const activeSession = sessions.find((s) => s.id === activeSessionId);
  const activeTopicMeta = useMemo(() => getTopicMetaByLabel(activeSession?.topic ?? null), [activeSession?.topic]);
  
  // Dashboard-driven milestone and context
  const weakFocus = dashboardSnapshot?.weakTopics?.[0] || null;
  const strongFocus = dashboardSnapshot?.strengths?.[0] || null;

  const milestoneTitle = weakFocus ? `Improve ${weakFocus}` : `${activeSession?.topic || 'Core Concepts'} Mastery`;
  const milestoneDescription = weakFocus
    ? `Raise accuracy on ${weakFocus} with 5 guided attempts and no direct hints.`
    : `Demonstrate clear reasoning and efficient problem solving in ${activeSession?.topic || 'your current topic'}.`;

  const historicalContext = useMemo(() => {
    const key = activeTopicMeta?.key;
    const map: Record<string, Array<{ title: string; desc: string }>> = {
      'binary-search': [
        { title: 'Linear to Logarithmic', desc: 'Classic shift from O(n) search to O(log n) efficiency.' },
        { title: 'Sorted Data Structures', desc: 'Binary search inspired trees and index-based retrieval.' },
      ],
      'merge-sort': [
        { title: 'Divide and Conquer Era', desc: 'Merge sort formalized recursive splitting strategies.' },
        { title: 'Stable Sorting Foundations', desc: 'Set the stage for stable external sorting pipelines.' },
      ],
      'time-work': [
        { title: 'Rate-Based Reasoning', desc: 'Work-rate models simplify multi-worker scheduling problems.' },
        { title: 'LCM Method Adoption', desc: 'LCM-based units improved speed in aptitude problem solving.' },
      ],
      percentages: [
        { title: 'Proportion to Percent', desc: 'Standardized comparison by converting parts per hundred.' },
        { title: 'Applied Quant Analysis', desc: 'Used heavily in profit-loss, growth, and trend calculations.' },
      ],
    };

    return map[key || ''] || [
      { title: 'Foundational Progression', desc: 'Conceptual clarity builds speed and confidence over time.' },
      { title: 'Structured Reasoning', desc: 'Step-wise problem solving improves consistency and accuracy.' },
    ];
  }, [activeTopicMeta?.key]);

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
    const userMessagePreview = input.slice(0, 30) + (input.length > 30 ? '...' : '');
    
    const userMsg: ChatMessage = { role: 'user', content: input };
    const updatedMsgs = [...activeSession.messages, userMsg];
    
    // Detect topic from first message if this is a free chat session
    let detectedTopic: string | null = null;
    let finalSessionTopic = activeSession.topic;
    
    if (isFirstUserMessage && activeSession.topic === null) {
      detectedTopic = detectTopicFromMessage(input);
      if (detectedTopic) {
        finalSessionTopic = detectedTopic;
      }
    }
    
    const updatedSession: ChatSession = { 
      ...activeSession, 
      topic: finalSessionTopic,
      messages: updatedMsgs,
      title: isFirstUserMessage ? userMessagePreview : activeSession.title
    };
    
    setSessions((prev) => prev.map((s) => s.id === updatedSession.id ? updatedSession : s));
    saveSession(updatedSession);
    setRecentSessions((prev) =>
      prev.map((item) =>
        item.id === updatedSession.id
          ? { ...item, title: updatedSession.title, topic: updatedSession.topic ? updatedSession.topic.toUpperCase() : 'FREE CHAT' }
          : item
      )
    );
    
    // If topic was detected, update the active topic ID
    if (detectedTopic) {
      const topicKey = getTopicMetaByLabel(detectedTopic)?.key;
      if (topicKey) {
        setActiveTopicId(topicKey);
      }
    }
    
    const inputValue = input;
    setInput('');
    setLoading(true);
    setIsThinking(true);

    try {
      // Send message to backend for all cases (free chat and topic-based)
      // Backend will route to Groq Socratic for free chat (topic === null)
      // or to stage-based logic for structured topics
      const data = await apiFetch<{ 
        reply: string;
        responseSource: string;
        session: { topic: string | null; stage: string; progress: number };
      }>('/chat', {
        method: 'POST',
        body: JSON.stringify({
          sessionId: activeSession.id,
          message: inputValue,
          topic: finalSessionTopic,
          mode: 'dsa',
        }),
      });
      
      const assistantMsg = data.reply;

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
      if (user?.id && finalSessionTopic) {
        const progressMode = activeTopicMeta?.category === 'aptitude' ? 'aptitude' : 'dsa';
        await recordProgress({
          sessionId: activeSession.id,
          topic: finalSessionTopic,
          mode: progressMode,
          isCorrect,
          hintLevel,
          difficulty: 'medium',
        });

        // Refetch right-panel insight in real-time
        try {
          await refreshCognitiveInsights();
        } catch (err) {
          console.error('Failed to update metrics:', err);
        }
      }

      // Auto-play voice when voice mode is enabled
      if (voiceEnabled) {
        speakText(assistantMsg, updatedMsgs.length);
      }
      
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error while contacting AI backend.';
      
      // Fallback response
      const fallbackSession: ChatSession = { 
        ...updatedSession, 
        messages: [
          ...updatedMsgs,
          {
            role: 'assistant',
            content:
              `I couldn't generate a response from the backend right now. Error: ${errorMessage}`,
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
        onNewChat={handleCreateNewChat}
        onFreeChat={handleCreateFreeChat}
      />

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col glass-panel rounded-2xl overflow-hidden relative">
        {/* Header */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-lg transition-colors border border-white/5"
              title="Go back"
            >
              <span className="material-symbols-outlined text-white text-lg">arrow_back</span>
            </button>
            <div>
              <h2 className="text-sm font-semibold text-white">{activeSession?.topic || 'Free Chat'}</h2>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
              <span className="text-white/60">Context: 84%</span>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => { setVoiceEnabled((v) => !v); if (voiceEnabled) stopSpeech(); }}
                className={`transition-all text-lg ${voiceEnabled ? 'text-white' : 'text-white/40 hover:text-white'}`}
                title={voiceEnabled ? 'Voice on' : 'Voice off'}
              >
                <span className="material-symbols-outlined">{voiceEnabled ? 'volume_up' : 'volume_off'}</span>
              </button>
              <button className="text-white/40 hover:text-white transition-all text-lg">
                <span className="material-symbols-outlined">bolt</span>
              </button>
            </div>
          </div>
        </header>

        {/* Chat Content */}
        <div className="flex-1 overflow-y-auto hide-scrollbar">
          <div className="max-w-4xl mx-auto px-6 py-8 h-full flex flex-col">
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
              <div className="space-y-6 pb-8">
                {showKickoff && activeTopicMeta && (
                  <TopicKickoff meta={activeTopicMeta} onDismiss={() => setShowKickoff(false)} />
                )}
                {activeSession?.messages.map((msg, idx) => (
                  <div key={idx} className={`flex gap-4 animate-fadeIn ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'assistant' && (
                      <div className="w-9 h-9 rounded-lg bg-white/10 shrink-0 flex items-center justify-center border border-white/10 overflow-hidden backdrop-blur-md mt-1">
                        <span className="material-symbols-outlined text-sm text-white/60" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                      </div>
                    )}
                    <div className={msg.role === 'user' ? 'max-w-xs' : 'max-w-2xl'}>
                      <div className={`${msg.role === 'user' ? 'bg-white/10 rounded-xl p-4 text-white' : 'bg-white/5 border border-white/10 rounded-xl p-5'} text-base leading-relaxed break-all`}>
                        <div className={msg.role === 'user' ? 'text-white' : 'text-white/90'}>
                          {msg.content}
                        </div>
                      </div>
                      {msg.role === 'assistant' && (
                        <button
                          onClick={() => speakingIdx === idx ? stopSpeech() : speakText(msg.content, idx)}
                          className="mt-2 text-xs font-semibold text-white/40 hover:text-white/70 transition-colors flex items-center gap-1.5"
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
                  <div className="flex gap-4 animate-fadeIn">
                    <div className="w-9 h-9 rounded-lg bg-white/10 shrink-0 flex items-center justify-center border border-white/10">
                      <span className="material-symbols-outlined text-sm text-white/60" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                    </div>
                    <div className="flex items-center gap-2 px-5 py-4 bg-white/5 border border-white/10 rounded-xl">
                      <span className="text-sm text-white/70">Analyzing your response</span>
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesContainerRef} />
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="sticky bottom-0 bg-linear-to-t from-black/60 to-transparent pt-6 pb-8 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="relative group">
              <div className="absolute -inset-1 bg-white/5 blur-lg rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"></div>
              <div className="relative flex items-center bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 px-5 py-4 focus-within:border-white/20 transition-all duration-300">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Ask about the pivot logic..."
                  disabled={loading}
                  className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder:text-white/40 text-base outline-none"
                />
                <div className="flex items-center gap-4">
                  <button className="text-white/40 hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-xl">attach_file</span>
                  </button>
                  <button
                    onClick={sendMessage}
                    disabled={loading || !input.trim()}
                    className="w-10 h-10 rounded-lg bg-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                  >
                    <span className="material-symbols-outlined text-black text-lg font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-center gap-8 text-xs text-white/30">
              <span>Socratiq v2.4</span>
              <span>Latency: 12ms</span>
            </div>
          </div>
        </div>
      </main>

      {/* Right Panel - Cognitive Mastery */}
      <aside className="w-80 glass-panel rounded-2xl flex flex-col p-8 overflow-y-auto hide-scrollbar">
        <h3 className="text-xs uppercase tracking-widest font-bold text-white/80 mb-8">Cognitive Mastery</h3>
        
        {/* Progress Section */}
        <section className="space-y-8 mb-12">
          <div className="group">
            <div className="flex justify-between mb-2.5 items-end">
              <span className="text-xs text-white/60 font-semibold">Conceptual Depth</span>
              <span className="text-sm text-white font-bold">{metrics.conceptualDepth}%</span>
            </div>
            <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-white progress-glow transition-all duration-1000" style={{ width: `${metrics.conceptualDepth}%` }}></div>
            </div>
          </div>
          <div className="group">
            <div className="flex justify-between mb-2.5 items-end">
              <span className="text-xs text-white/60 font-semibold">Implementation Skill</span>
              <span className="text-sm text-white font-bold">{metrics.implementationSkill}%</span>
            </div>
            <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-white progress-glow transition-all duration-1000" style={{ width: `${metrics.implementationSkill}%` }}></div>
            </div>
          </div>
          <div className="group">
            <div className="flex justify-between mb-2.5 items-end">
              <span className="text-xs text-white/60 font-semibold">Critical Reasoning</span>
              <span className="text-sm text-white font-bold">{metrics.criticalReasoning}%</span>
            </div>
            <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-white progress-glow transition-all duration-1000" style={{ width: `${metrics.criticalReasoning}%` }}></div>
            </div>
          </div>
        </section>

        {/* Milestones Card */}
        <section className="mb-14">
          <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/30 mb-5 px-1">Target Milestone</h4>
          <div className="p-6 bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm">
            <p className="text-xs text-white font-bold mb-2">{milestoneTitle}</p>
            <p className="text-[11px] text-white/50 leading-relaxed font-medium">{milestoneDescription}</p>
            <p className="text-[10px] text-white/40 mt-3">Weak Focus: {weakFocus || "None"} | Strong Focus: {strongFocus || "Building"}</p>
          </div>
        </section>

        {/* Timeline */}
        <section className="mb-14 px-1">
          <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/30 mb-6">Historical Context</h4>
          <div className="relative pl-6 border-l border-white/10 space-y-8">
            {historicalContext.map((item, idx) => (
              <div key={item.title} className={`relative ${idx > 0 ? 'opacity-60' : ''}`}>
                <div className={`absolute -left-[31px] top-1.5 w-3 h-3 rounded-full ${idx === 0 ? 'bg-white shadow-[0_0_10px_white]' : 'bg-white/20 border border-white/40'}`}></div>
                <p className={`text-xs font-bold ${idx === 0 ? 'text-white' : 'text-white/80'}`}>{item.title}</p>
                <p className="text-[10px] text-white/40 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Footer Action */}
        <div className="mt-auto">
          <button 
            onClick={handleLogout}
            className="w-full py-3 rounded-lg flex items-center justify-center gap-2 text-white border border-white/10 bg-white/5 hover:bg-white hover:text-black transition-all duration-500 group overflow-hidden relative text-xs font-semibold"
          >
            <span className="material-symbols-outlined text-sm group-hover:scale-110 transition-transform relative z-10">logout</span>
            <span>Terminate Session</span>
          </button>
        </div>
      </aside>
    </div>
  );
}












