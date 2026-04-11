import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../lib/api';
import { ChatSidebar } from '../components/ChatSidebar';
import { getSessions, createSession, saveSession } from '../lib/chatSession';
import type { ChatSession, ChatMessage } from '../lib/chatSession';

export function ChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loaded = getSessions();
    setSessions(loaded);
    if (loaded.length > 0) {
      setActiveSessionId(loaded[0].id);
    }
  }, []);

  const activeSession = sessions.find((s) => s.id === activeSessionId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages]);

  const handleNewChat = (topic: string) => {
    const newSession = createSession(topic);
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  const handleSelectSession = (id: string) => {
    setActiveSessionId(id);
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

  const recordProgress = async (isCorrect: boolean) => {
    if (!activeSession) return;
    const dbTopicId = activeSession.topic.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-');
    const mode = (dbTopicId === 'percentages' || dbTopicId === 'time-work') ? 'aptitude' : 'dsa';
      
    await apiFetch('/progress', {
      method: 'POST',
      body: JSON.stringify({
        sessionId: activeSession.id,
        topic: dbTopicId,
        mode: mode,
        isCorrect,
        difficulty: 'easy',
      }),
    }).catch(console.error);
  };

  return (
    <div className="flex h-screen w-full bg-black text-white overflow-hidden pt-[72px]">
      <ChatSidebar 
        sessions={sessions} 
        activeSessionId={activeSessionId} 
        onNewChat={handleNewChat} 
        onSelectSession={handleSelectSession} 
      />

      <div className="flex-1 flex flex-col relative bg-surface-container-lowest">
        {/* Header Title */}
        {activeSession && (
          <header className="h-14 border-b border-white/5 flex items-center px-6 shrink-0 bg-surface-container-low/50 backdrop-blur-sm z-10 w-full absolute top-0">
             <span className="font-medium text-sm text-neutral-200 truncate">{activeSession.title}</span>
             <span className="ml-4 text-[10px] uppercase tracking-widest px-2 py-1 bg-primary/10 text-primary rounded-full">{activeSession.topic}</span>
          </header>
        )}

        {/* Scrollable Messages Area */}
        <div className="flex-1 overflow-y-auto pb-32 pt-14 px-4 sm:px-12 w-full max-w-4xl mx-auto scroll-smooth">
          {!activeSession ? (
            <div className="h-full flex items-center justify-center flex-col opacity-50">
               <span className="material-symbols-outlined text-6xl mb-4">forum</span>
               <p className="text-xl font-medium">Select or create a chat to begin.</p>
            </div>
          ) : (
            <div className="space-y-8 py-8">
              {activeSession.messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-4 ${msg.role === 'assistant' ? 'items-start' : 'items-center justify-end'}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 flex-shrink-0 bg-emerald-700 rounded-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-sm text-white">psychology</span>
                    </div>
                  )}
                  <div className={`max-w-xl prose prose-invert prose-p:leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-surface-container-high px-5 py-3 rounded-3xl rounded-tr-sm text-neutral-200'
                      : 'text-neutral-300'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Fixed Input Area relative to the chat pane */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-surface-container-lowest to-transparent pb-6 pt-12">
          <div className="max-w-4xl mx-auto flex flex-col gap-2">
             
            {/* Quick Action Buttons (Mentor UI) */}
            {activeSession && activeSession.messages.length > 1 && (
              <div className="flex justify-end gap-2 mb-1 px-4">
                 <button onClick={() => recordProgress(true)} className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-full text-[10px] uppercase tracking-wider text-emerald-400 font-bold transition">Mark Correct</button>
                 <button onClick={() => recordProgress(false)} className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-full text-[10px] uppercase tracking-wider text-amber-400 font-bold transition">Need Hint</button>
              </div>
            )}

            <div className="relative flex items-end gap-2 bg-surface-container-high rounded-[26px] p-2 border border-white/5 shadow-xl">
              <textarea
                className="w-full bg-transparent border-none focus:ring-0 text-white placeholder-neutral-500 px-4 py-3 resize-none max-h-32 text-sm leading-relaxed"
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
              />
              <button
                className="w-10 h-10 flex flex-shrink-0 items-center justify-center bg-white text-black rounded-full hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 transition-all mb-1 mr-1"
                onClick={sendMessage}
                disabled={loading || !input.trim() || !activeSession}
              >
                {loading ? (
                  <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
                ) : (
                  <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
                )}
              </button>
            </div>
            <div className="text-center text-[10px] text-neutral-600 mt-1">
              Socratiq AI can make logical mistakes. Verify complex logic.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
