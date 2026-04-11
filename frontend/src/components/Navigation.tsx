import React from 'react';
import type { PageType } from '../types';

interface SidebarProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'analytics', label: 'Analytics', icon: '📈' },
    { id: 'courses', label: 'Courses', icon: '📚' },
    { id: 'goals', label: 'Goals', icon: '🎯' },
    { id: 'library', label: 'Library', icon: '📖' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 flex flex-col p-6 z-50 bg-gradient-to-b from-amber-50 to-orange-50 shadow-lg border-r border-amber-200/40 rounded-r-3xl">
      {/* Logo */}
      <div className="mb-10 flex items-center gap-3 pb-6 border-b border-amber-200/30">
        <div className="w-11 h-11 bg-gradient-to-br from-primary to-indigo-700 flex items-center justify-center rounded-xl text-white text-lg font-bold shadow-lg shadow-primary/30">
          ✨
        </div>
        <div>
          <h1 className="font-['Manrope'] font-extrabold text-indigo-900 text-lg tracking-tight">
            Socratiq
          </h1>
          <p className="text-[9px] uppercase tracking-widest text-indigo-700/70 font-bold">
            Enlightened Studio
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate('dashboard')}
            className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl font-['Manrope'] font-semibold tracking-wide transition-all duration-300 ${
              currentPage === 'dashboard'
                ? 'text-indigo-900 bg-white shadow-md border border-indigo-200/30'
                : 'text-slate-600 hover:text-indigo-800 hover:bg-white/50 hover:translate-x-1'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Pro Upgrade & Footer */}
      <div className="mt-auto space-y-6 pt-6 border-t border-amber-200/30">
        <div className="bg-gradient-to-br from-indigo-900 to-indigo-800 p-5 rounded-2xl relative overflow-hidden group shadow-lg shadow-indigo-900/20">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all"></div>
          <p className="text-indigo-200 text-xs font-bold mb-2 uppercase tracking-wide">PRO ACCESS</p>
          <p className="text-white text-sm font-black mb-4 leading-snug">Unlock advanced analytics & AI tutor.</p>
          <button className="w-full bg-secondary-container text-on-secondary-container py-2.5 rounded-lg text-xs font-bold shadow-md shadow-secondary-container/30 transition-all hover:scale-105 active:scale-95 border border-secondary-fixed/20">
            Upgrade to Pro
          </button>
        </div>

        <div className="space-y-2">
          <button className="w-full flex items-center gap-3.5 px-4 py-2.5 text-slate-600 hover:text-indigo-800 hover:bg-white/50 rounded-lg transition-all text-sm font-medium">
            <span className="text-lg">⚙️</span>
            <span>Settings</span>
          </button>
          <button className="w-full flex items-center gap-3.5 px-4 py-2.5 text-slate-600 hover:text-indigo-800 hover:bg-white/50 rounded-lg transition-all text-sm font-medium">
            <span className="text-lg">💬</span>
            <span>Support</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

interface TopNavProps {
  onNotifications?: () => void;
  onLogout?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ onLogout }) => {
  return (
    <header className="sticky top-0 z-40 w-full ml-64 max-w-[calc(100%-16rem)] flex items-center justify-between px-8 h-16 bg-white/80 backdrop-blur-lg border-b border-amber-200/40 shadow-sm">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-full max-w-md">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400 text-lg">
            🔍
          </span>
          <input
            className="w-full bg-amber-50/50 border border-amber-200/30 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary/40 focus:border-primary/60 placeholder:text-slate-400 outline-none transition-all font-medium"
            placeholder="Search insights..."
            type="text"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4 border-r border-amber-200/30 pr-6">
          <button className="text-slate-500 hover:text-primary hover:scale-110 transition-all duration-300 text-xl">
            🔔
          </button>
          <button className="text-slate-500 hover:text-secondary hover:scale-110 transition-all duration-300 text-xl">
            📚
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-bold text-indigo-900">Dr. Aris</p>
            <p className="text-[10px] text-slate-500 font-semibold">Curator</p>
          </div>
          <img
            alt="User profile"
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-200 to-indigo-100 border-2 border-white shadow-md hover:shadow-lg transition-shadow"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAbQllFIQEB8n4o8_dZCVHWZffHYNDftyDWuy6aiLkHj3W1XZ7Qpl9-Fu_Ixs2tGQreBbgPQ4u2RbZCmbg8YAxG4teWCDVhFSvYz7TrRtdygexVb4AEoxjdPo5VSfDRb-dfEu7tpp3s2CnLTxJTtSN1-P1T38LrumFT9rKUUN3etKfLHYxfFzDHviTonRXs1u7zAtUiGQcmMRajOMk7r_iRIctwKFwHKE1ByJ8O6REA0BRw-t91nIcrHXJS8FG6UiIjZwN8zG5Sqw"
          />
        </div>

        <button
          onClick={onLogout}
          className="px-4 py-2.5 rounded-lg text-error-600 font-semibold text-sm hover:bg-error-50 transition-all duration-300 border border-error-200/40 shadow-sm hover:shadow-md"
        >
          Logout
        </button>
      </div>
    </header>
  );
};
