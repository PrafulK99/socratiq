import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllTopics } from '../lib/topicCatalog';
import type { RecentSession } from './RecentSessions';

interface ChatSidebarProps {
  sessions: RecentSession[];
  activeSessionId: string | null;
  activeTopicId?: string;
  onSelectSession: (id: string) => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  sessions,
  activeSessionId,
  activeTopicId = 'binary-search',
  onSelectSession,
}) => {
  const navigate = useNavigate();
  const topics = getAllTopics();
  const dsaTopics = topics.filter((t) => t.category === 'dsa');
  const aptitudeTopics = topics.filter((t) => t.category === 'aptitude');

  return (
    <aside className="w-72 glass-panel rounded-xl flex flex-col py-8 px-5">
      {/* Branding */}
      <div className="mb-10 flex items-center gap-4 px-2">
        <div className="w-10 h-10 bg-white flex items-center justify-center rounded-lg shadow-lg">
          <span className="text-black font-black text-sm">S</span>
        </div>
        <div>
          <h1 className="text-xl font-black tracking-tight text-white">Socratiq</h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">Cognitive Tutor</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-10 overflow-y-auto hide-scrollbar">
        {/* DSA Topics */}
        <section>
          <h2 className="px-4 text-[10px] uppercase tracking-[0.2em] font-bold text-white/30 mb-5">DSA Mastery</h2>
          <div className="space-y-2">
            {dsaTopics.map((topic) => (
              <button
                key={topic.key}
                onClick={() => navigate('/topics')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-full transition-all text-left ${
                  activeTopicId === topic.key
                    ? 'pill-active text-white'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="material-symbols-outlined text-sm">code</span>
                <span className="text-sm">{topic.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Aptitude Topics */}
        <section>
          <h2 className="px-4 text-[10px] uppercase tracking-[0.2em] font-bold text-white/30 mb-5">Aptitude Skills</h2>
          <div className="space-y-2">
            {aptitudeTopics.map((topic) => (
              <button
                key={topic.key}
                onClick={() => navigate('/topics')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-full transition-all text-left ${
                  activeTopicId === topic.key
                    ? 'pill-active text-white'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="material-symbols-outlined text-sm">psychology</span>
                <span className="text-sm">{topic.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Session History */}
        {sessions.length > 0 && (
          <section>
            <h2 className="px-4 text-[10px] uppercase tracking-[0.2em] font-bold text-white/30 mb-5">Session History</h2>
            <div className="space-y-4 px-4">
              {sessions.slice(0, 5).map((session) => (
                <button
                  key={session.id}
                  onClick={() => onSelectSession(session.id)}
                  className={`w-full text-left border-l-2 pl-4 py-1 transition-all ${
                    activeSessionId === session.id
                      ? 'border-white/40'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <p className={`text-xs truncate font-medium ${activeSessionId === session.id ? 'text-white' : 'text-white/90'}`}>
                    {session.title}
                  </p>
                  <p className="text-[10px] text-white/40 mt-1">
                    {Math.round((Date.now() - session.createdAt.getTime()) / 60000)} min ago
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-8 border-t border-white/5 space-y-2">
        <button className="w-full flex items-center gap-3 px-4 py-3 text-white/60 hover:text-white rounded-full transition-all text-left text-sm">
          <span className="material-symbols-outlined text-sm">person</span>
          <span>Account</span>
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-3 text-white/60 hover:text-white rounded-full transition-all text-left text-sm">
          <span className="material-symbols-outlined text-sm">settings</span>
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
};
