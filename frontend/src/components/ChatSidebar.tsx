import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllTopics } from '../lib/topicCatalog';
import type { RecentSession } from './RecentSessions';

interface ChatSidebarProps {
  sessions: RecentSession[];
  activeSessionId: string | null;
  activeTopicId?: string;
  onSelectSession: (id: string) => void;
  onNewChat?: (topic: string) => void;
  onFreeChat?: () => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  sessions,
  activeSessionId,
  activeTopicId = 'binary-search',
  onSelectSession,
  onNewChat,
  onFreeChat,
}) => {
  const navigate = useNavigate();
  const [showNewChatMenu, setShowNewChatMenu] = React.useState(false);
  const topics = getAllTopics();
  const dsaTopics = topics.filter((t) => t.category === 'dsa');
  const aptitudeTopics = topics.filter((t) => t.category === 'aptitude');

  return (
    <aside className="w-72 glass-panel rounded-2xl flex flex-col py-8 px-6">
      {/* Branding */}
      <div className="mb-8 flex items-center gap-3">
        <div className="w-9 h-9 bg-white flex items-center justify-center rounded-lg shadow-lg">
          <span className="text-black font-black text-sm">S</span>
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white">Socratiq</h1>
          <p className="text-xs text-white/50">Cognitive Tutor</p>
        </div>
      </div>

      {/* New Chat Buttons */}
      <div className="mb-8 space-y-2">
        <div className="relative">
          <button
            onClick={() => setShowNewChatMenu(!showNewChatMenu)}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-3 bg-white/10 hover:bg-white/15 border border-white/10 rounded-lg transition-all text-white font-semibold text-sm"
          >
            <span className="material-symbols-outlined text-lg">add</span>
            New Topic Chat
          </button>

          {/* Topic Dropdown Menu */}
          {showNewChatMenu && (
            <div className="absolute top-14 left-0 right-0 z-50 bg-black/90 border border-white/10 rounded-lg backdrop-blur-xl shadow-2xl max-h-60 overflow-y-auto">
              {/* DSA Topics */}
              {dsaTopics.length > 0 && (
                <>
                  <div className="px-4 py-2.5 text-xs font-semibold text-white/40 sticky top-0 bg-black/40">
                    DSA Topics
                  </div>
                  {dsaTopics.map((topic) => (
                    <button
                      key={topic.key}
                      onClick={() => {
                        onNewChat?.(topic.label);
                        setShowNewChatMenu(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-white/80 hover:bg-white/10 hover:text-white transition-colors flex items-center gap-2.5 border-b border-white/5 last:border-b-0"
                    >
                      <span className="material-symbols-outlined text-sm shrink-0">code</span>
                      <span className="truncate">{topic.label}</span>
                    </button>
                  ))}
                </>
              )}

              {/* Aptitude Topics */}
              {aptitudeTopics.length > 0 && (
                <>
                  <div className="px-4 py-2.5 text-xs font-semibold text-white/40 sticky top-0 bg-black/40">
                    Aptitude Topics
                  </div>
                  {aptitudeTopics.map((topic) => (
                    <button
                      key={topic.key}
                      onClick={() => {
                        onNewChat?.(topic.label);
                        setShowNewChatMenu(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-white/80 hover:bg-white/10 hover:text-white transition-colors flex items-center gap-2.5 border-b border-white/5 last:border-b-0"
                    >
                      <span className="material-symbols-outlined text-sm shrink-0">psychology</span>
                      <span className="truncate">{topic.label}</span>
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        <button
          onClick={onFreeChat}
          className="w-full flex items-center justify-center gap-2.5 px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all text-white font-semibold text-sm"
        >
          <span className="material-symbols-outlined text-lg">chat</span>
          Free Chat
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-8 overflow-y-auto hide-scrollbar">
        {/* DSA Topics */}
        <section>
          <h2 className="px-4 text-xs font-semibold text-white/50 mb-4">DSA Mastery</h2>
          <div className="space-y-1.5">
            {dsaTopics.map((topic) => (
              <button
                key={topic.key}
                onClick={() => navigate('/topics')}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg transition-all text-left text-sm ${
                  activeTopicId === topic.key
                    ? 'bg-white/10 text-white font-medium'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="material-symbols-outlined text-sm shrink-0">code</span>
                <span className="truncate">{topic.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Aptitude Topics */}
        <section>
          <h2 className="px-4 text-xs font-semibold text-white/50 mb-4">Aptitude Skills</h2>
          <div className="space-y-1.5">
            {aptitudeTopics.map((topic) => (
              <button
                key={topic.key}
                onClick={() => navigate('/topics')}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg transition-all text-left text-sm ${
                  activeTopicId === topic.key
                    ? 'bg-white/10 text-white font-medium'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="material-symbols-outlined text-sm shrink-0">psychology</span>
                <span className="truncate">{topic.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Session History */}
        {sessions.length > 0 && (
          <section>
            <h2 className="px-4 text-xs font-semibold text-white/50 mb-4">Session History</h2>
            <div className="space-y-1 px-1 max-h-80 overflow-y-auto hide-scrollbar">
              {sessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => onSelectSession(session.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg transition-all border-l-2 ${
                    activeSessionId === session.id
                      ? 'bg-white/10 border-white/40 text-white'
                      : 'border-white/10 hover:bg-white/5 hover:border-white/20 text-white/90'
                  }`}
                >
                  <p className={`text-xs truncate font-medium`}>
                    {session.title}
                  </p>
                  <p className="text-xs text-white/40 mt-0.5">
                    {Math.round((Date.now() - session.createdAt.getTime()) / 60000)} min ago
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-6 border-t border-white/10 space-y-1">
        <button className="w-full flex items-center gap-3 px-4 py-2.5 text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition-all text-left text-sm">
          <span className="material-symbols-outlined text-sm">person</span>
          <span>Account</span>
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-2.5 text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition-all text-left text-sm">
          <span className="material-symbols-outlined text-sm">settings</span>
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
};
