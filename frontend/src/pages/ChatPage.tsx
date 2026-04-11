import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSessions, createSession, saveSession } from '../lib/chatSession';
import type { ChatSession, ChatMessage } from '../lib/chatSession';
import { Sidebar } from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import type { RecentSession } from '../components/RecentSessions';
import { TopicKickoff } from '../components/TopicKickoff';
import {
  getSidebarTopicIdFromLabel,
  getTopicLabelFromSidebarId,
  getTopicMetaByLabel,
  getTopicMetaByRouteId,
} from '../lib/topicCatalog';
import { apiFetch } from '../lib/api';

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
  const { signOut } = useAuth();
  
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeTopicId, setActiveTopicId] = useState('topic-3');
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [showKickoff, setShowKickoff] = useState(true);

  // ─── TTS State ──────────────────────────────────────────────────────────
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const speakingIdxRef = useRef<number | null>(null);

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
    setActiveTopicId(getSidebarTopicIdFromLabel(nextActive?.topic ?? 'Binary Search'));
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
  const sidebarItems = useMemo(() => recentSessions, [recentSessions]);
  const activeTopicMeta = useMemo(() => getTopicMetaByLabel(activeSession?.topic ?? null), [activeSession?.topic]);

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
    setActiveTopicId(getSidebarTopicIdFromLabel(topic));
    addRecentSession(newSession);
  };

  const handleSelectSession = (id: string) => {
    setActiveSessionId(id);
    const selected = sessions.find((session) => session.id === id);
    if (selected) {
      setActiveTopicId(getSidebarTopicIdFromLabel(selected.topic));
    }
  };

  const handleSelectTopic = (topicId: string) => {
    const topicLabel = getTopicLabelFromSidebarId(topicId);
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
    <div className="bg-neutral-900 text-white min-h-screen flex overflow-hidden">
      {/* Left Sidebar - Original */}
      <Sidebar
        items={sidebarItems}
        activeId={activeSessionId}
        activeTopicId={activeTopicId}
        onSelect={handleSelectSession}
        onSelectTopic={handleSelectTopic}
      />

      {/* Center Chat Area */}
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-neutral-800/80 backdrop-blur-xl border-b border-neutral-800 h-16 flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <div className="font-black text-sm uppercase tracking-widest text-neutral-500">
              Active Session: <span className="text-white ml-2">{activeSession?.topic?.toUpperCase() || 'SESSION'}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Contextual Depth</span>
              <div className="w-40 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                <div className="w-3/4 h-full bg-neutral-400 rounded-full"></div>
              </div>
              <span className="text-xs font-bold text-neutral-400">84%</span>
            </div>
            <button 
              onClick={() => { setVoiceEnabled((v) => !v); if (voiceEnabled) stopSpeech(); }}
              className="p-2 rounded-lg hover:bg-neutral-700 text-neutral-500 hover:text-white transition-all"
              title={voiceEnabled ? 'Voice ON' : 'Voice OFF'}
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: voiceEnabled ? "'FILL' 1" : undefined }}>
                {voiceEnabled ? 'volume_up' : 'volume_off'}
              </span>
            </button>
          </div>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
          {!activeSession ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center max-w-2xl">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-neutral-800 flex items-center justify-center border border-neutral-700">
                  <span className="material-symbols-outlined text-3xl text-neutral-400" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                </div>
                <h2 className="text-2xl font-black mb-4">Ready to Learn?</h2>
                <p className="text-neutral-500 mb-8">{lastAssistantMessage}</p>
              </div>
            </div>
          ) : (
            <>
              {showKickoff && activeTopicMeta && (
                <TopicKickoff meta={activeTopicMeta} onDismiss={() => setShowKickoff(false)} />
              )}
              {activeSession?.messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-10 h-10 rounded-full bg-neutral-800 flex-shrink-0 flex items-center justify-center border border-neutral-700">
                      <span className="material-symbols-outlined text-lg text-neutral-400" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                    </div>
                  )}
                  <div className={`max-w-lg ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                    <div className={`px-5 py-4 rounded-2xl ${
                      msg.role === 'user'
                        ? 'bg-neutral-800 text-white'
                        : 'bg-neutral-800 text-neutral-200 border border-neutral-700'
                    }`}>
                      <div className="whitespace-pre-line leading-relaxed text-sm md:text-base break-words">{msg.content}</div>
                    </div>
                    <div className="text-xs text-neutral-600 mt-2 uppercase tracking-widest font-medium">
                      {msg.role === 'assistant' ? 'Socratical' : 'Me'} • {idx === activeSession?.messages.length - 1 ? 'NOW' : 'JUST NOW'}
                    </div>
                    {msg.role === 'assistant' && (
                      <button
                        onClick={() => speakingIdx === idx ? stopSpeech() : speakText(msg.content, idx)}
                        className="mt-2 text-xs font-bold text-neutral-600 hover:text-neutral-300 transition-colors flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: speakingIdx === idx ? "'FILL' 1" : undefined }}>
                          {speakingIdx === idx ? 'stop_circle' : 'volume_up'}
                        </span>
                        {speakingIdx === idx ? 'Stop' : 'Listen'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {isThinking && (
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-neutral-800 flex-shrink-0 flex items-center justify-center border border-neutral-700">
                    <span className="material-symbols-outlined text-lg text-neutral-400" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                  </div>
                  <div className="flex items-center gap-2 px-5 py-4 rounded-2xl bg-neutral-800 border border-neutral-700">
                    <span className="text-sm text-neutral-400">Analyzing your response</span>
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="sticky bottom-0 bg-gradient-to-t from-neutral-900 via-neutral-900 to-transparent border-t border-neutral-800 px-8 py-6">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type your logical inquiry..."
              disabled={loading}
              className="flex-1 bg-neutral-800 border border-neutral-700 rounded-full px-6 py-3 text-white placeholder:text-neutral-600 focus:outline-none focus:border-neutral-600 focus:ring-2 focus:ring-neutral-700 transition-all disabled:opacity-50"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="w-11 h-11 rounded-full bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 flex items-center justify-center text-white transition-all"
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>arrow_forward</span>
            </button>
          </div>
        </div>
      </main>

      {/* Right Sidebar - Cognitive Mastery */}
      <aside className="w-64 bg-neutral-800/40 border-l border-neutral-800 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-neutral-600 mb-6">Cognitive Mastery</h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-neutral-400">Conceptual Depth</span>
                  <span className="text-sm font-black text-white">85%</span>
                </div>
                <div className="h-1.5 bg-neutral-700 rounded-full overflow-hidden">
                  <div className="w-[85%] h-full bg-neutral-400"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-neutral-400">Implementation Skill</span>
                  <span className="text-sm font-black text-white">62%</span>
                </div>
                <div className="h-1.5 bg-neutral-700 rounded-full overflow-hidden">
                  <div className="w-[62%] h-full bg-neutral-500"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-neutral-400">Critical Reasoning</span>
                  <span className="text-sm font-black text-white">84%</span>
                </div>
                <div className="h-1.5 bg-neutral-700 rounded-full overflow-hidden">
                  <div className="w-[84%] h-full bg-neutral-300"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-neutral-800 pt-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-neutral-600 mb-4">Next Milestone</h3>
            <div className="bg-neutral-800 border border-neutral-700 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-3">
                <span className="material-symbols-outlined text-neutral-500">flag</span>
                <div>
                  <p className="text-sm font-bold text-white">Master Recursive Splits</p>
                  <p className="text-xs text-neutral-600">Milestone 3</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-neutral-800 pt-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-neutral-600 mb-4">Historical Context</h3>
            <ul className="space-y-3 text-xs text-neutral-500">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neutral-600 rounded-full"></span>
                Linear Search Deficiencies
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neutral-600 rounded-full"></span>
                Sorting Algorithms Intro
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neutral-600 rounded-full"></span>
                Time Complexity Basics
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-neutral-800 p-6 bg-gradient-to-t from-neutral-900 to-transparent">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg font-bold text-sm uppercase tracking-widest transition-all border border-neutral-700 hover:border-neutral-600">
            <span className="material-symbols-outlined text-base">logout</span>
            Logout
          </button>
        </div>
      </aside>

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
