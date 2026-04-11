import React from 'react';
import type { ChatSession } from '../lib/chatSession';

const TOPICS = [
  { id: 'Binary Search', label: 'Binary Search' },
  { id: 'Two Pointers', label: 'Two Pointers' },
  { id: 'Sliding Window', label: 'Sliding Window' },
  { id: 'Merge Sort', label: 'Merge Sort' },
  { id: 'Percentages', label: 'Percentages' },
  { id: 'Time & Work', label: 'Time & Work' },
];

interface ChatSidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onNewChat: (topic: string) => void;
  onSelectSession: (id: string) => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
}) => {
  return (
    <div className="w-64 bg-surface-container-lowest border-r border-white/5 flex flex-col h-full overflow-hidden">
      {/* New Chat Actions */}
      <div className="p-4 space-y-2 border-b border-white/5">
        <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-3 px-2">New Context</h2>
        {TOPICS.map((topic) => (
          <button
            key={topic.id}
            onClick={() => onNewChat(topic.id)}
            className="w-full text-left px-3 py-2 text-sm text-neutral-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors flex items-center gap-3"
          >
            <span className="material-symbols-outlined text-sm opacity-70">add_circle</span>
            {topic.label}
          </button>
        ))}
      </div>

      {/* History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-3 mt-2 px-2">Recent Sessions</h2>
        {sessions.length === 0 ? (
          <p className="text-xs text-neutral-600 px-2 italic">No history yet.</p>
        ) : (
          sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => onSelectSession(session.id)}
              className={`w-full text-left px-3 py-2.5 text-sm rounded-lg transition-colors flex flex-col gap-1 ${
                activeSessionId === session.id
                  ? 'bg-white/10 text-white'
                  : 'text-neutral-400 hover:bg-white/5'
              }`}
            >
              <span className="truncate font-medium block w-full">{session.title}</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary/70">{session.topic}</span>
            </button>
          ))
        )}
      </div>
      
      {/* Footer Branding */}
      <div className="p-4 border-t border-white/5 flex items-center gap-3">
         <span className="material-symbols-outlined text-primary text-xl">psychology</span>
         <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">Socratiq AI</span>
      </div>
    </div>
  );
};
