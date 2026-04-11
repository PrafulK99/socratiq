import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TopicCard } from '../components/TopicCard';
import { apiFetch } from '../lib/api';

interface Topic {
  id: string;
  mode: 'dsa' | 'aptitude';
  title: string;
  description: string;
  category: string;
  difficulty: 'Fundamental' | 'Intermediate' | 'Critical';
  icon: string;
  imageUrl?: string;
  conceptText: string;
  videoUrl?: string;
  audioUrl?: string;
  assessmentCount?: number;
  assessmentTime?: string;
  averageScore?: number;
}

const MOCK_TOPICS: Topic[] = [
  {
    id: 'binary-search',
    mode: 'dsa',
    title: 'Binary Search',
    description: 'Master searching algorithms with optimal time complexity.',
    category: 'Algorithms',
    difficulty: 'Fundamental',
    icon: 'search',
    conceptText: 'Binary search divides a sorted array in half to find elements efficiently.',
    assessmentCount: 5,
    assessmentTime: '15 mins',
    averageScore: 85,
  },
  {
    id: 'merge-sort',
    mode: 'dsa',
    title: 'Merge Sort',
    description: 'Learn efficient divide-and-conquer sorting techniques.',
    category: 'Algorithms',
    difficulty: 'Intermediate',
    icon: 'sort',
    conceptText: 'Merge sort uses divide and conquer to sort arrays in O(n log n) time.',
    assessmentCount: 8,
    assessmentTime: '25 mins',
    averageScore: 78,
  },
  {
    id: 'dynamic-programming',
    mode: 'dsa',
    title: 'Dynamic Programming',
    description: 'Optimize complex problems by breaking them into subproblems.',
    category: 'Advanced',
    difficulty: 'Critical',
    icon: 'memory',
    conceptText: 'Dynamic programming solves overlapping subproblems using memoization.',
    assessmentCount: 12,
    assessmentTime: '45 mins',
    averageScore: 0,
  },
  {
    id: 'percentages',
    mode: 'aptitude',
    title: 'Percentages',
    description: 'Master percentage calculations and applications.',
    category: 'Mathematics',
    difficulty: 'Fundamental',
    icon: 'percent',
    conceptText: 'Percentages express parts of a whole as fractions of 100.',
    assessmentCount: 10,
    assessmentTime: '20 mins',
    averageScore: 92,
  },
  {
    id: 'time-work',
    mode: 'aptitude',
    title: 'Time & Work',
    description: 'Solve problems involving work rates and time management.',
    category: 'Mathematics',
    difficulty: 'Intermediate',
    icon: 'schedule',
    conceptText: 'Time and work problems involve calculating rates and combined efforts.',
    assessmentCount: 8,
    assessmentTime: '25 mins',
    averageScore: 88,
  },
  {
    id: 'profit-loss',
    mode: 'aptitude',
    title: 'Profit & Loss',
    description: 'Understand business mathematics and financial calculations.',
    category: 'Mathematics',
    difficulty: 'Intermediate',
    icon: 'trending_up',
    conceptText: 'Profit and loss calculations determine financial gains or losses.',
    assessmentCount: 6,
    assessmentTime: '20 mins',
    averageScore: 0,
  },
];

const PROCTORING_KEY = 'socratiq_proctoring';

export function TopicsPage() {
  const [topics, setTopics] = useState<Topic[]>(MOCK_TOPICS);
  const [mode, setMode] = useState<'dsa' | 'aptitude'>('dsa');
  const [proctoringNotes, setProctoringNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    const raw = localStorage.getItem(PROCTORING_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Record<string, { reason?: string }>;
        const notes: Record<string, string> = {};
        Object.entries(parsed).forEach(([key, value]) => {
          if (value?.reason) notes[key] = value.reason;
        });
        setProctoringNotes(notes);
      } catch {
        setProctoringNotes({});
      }
    }
  }, []);

  useEffect(() => {
    // Try to fetch from API, fall back to mock data if it fails
    apiFetch<{ topics: Topic[] }>('/topics')
      .then((data) => {
        if (data?.topics && data.topics.length > 0) {
          setTopics(data.topics);
        }
      })
      .catch(() => {
        // Keep mock data on error
        console.log('Using mock data for topics');
      });
  }, []);

  const filtered = topics.filter((t) => t.mode === mode);

  return (
    <div className="min-h-screen bg-background text-on-surface flex">
      {/* ========== SIDEBAR ========== */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 bg-black/40 backdrop-blur-3xl flex-col p-8 z-50 border-r border-white/5 overflow-y-auto">
        {/* Logo */}
        <div className="mb-12">
          <Link to="/" className="text-2xl font-black tracking-tighter text-white hover:opacity-80 transition-opacity">
            SocraticAI
          </Link>
          <div className="font-sans uppercase tracking-[0.2em] text-[9px] text-neutral-500 mt-1.5 font-bold">Premium Plan</div>
        </div>

        {/* Search Bar */}
        <div className="mb-8 relative group">
          <span className="material-symbols-outlined absolute left-3 top-[11px] text-neutral-500 text-[18px] group-focus-within:text-white transition-colors">search</span>
          <input className="w-full bg-white/5 border border-white/10 rounded-xl text-[13px] py-2.5 pl-10 focus:ring-0 focus:border-white/20 focus:bg-white/[0.08] transition-all placeholder:text-neutral-600 outline-none" placeholder="Search..." type="text"/>
        </div>

        {/* CTA Button */}
        <Link to="/chat" className="gradient-primary text-black font-extrabold text-[13px] py-4 rounded-xl flex items-center justify-center gap-2 mb-10 hover:brightness-110 active:scale-[0.98] transition-all w-full" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #d4d4d4 100%)' }}>
          <span className="material-symbols-outlined text-[20px] font-bold">add</span>
          NEW CHAT
        </Link>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto pr-2">
          <Link to="/chat" className="flex items-center gap-3.5 p-3 text-neutral-400 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer text-sm font-medium">
            <span className="material-symbols-outlined text-[20px]">chat</span> Chat
          </Link>
          <Link to="/student" className="flex items-center gap-3.5 p-3 text-neutral-400 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer text-sm font-medium">
            <span className="material-symbols-outlined text-[20px]">dashboard</span> Dashboard
          </Link>
          <Link to="/topics" className="flex items-center gap-3.5 p-3 bg-white/10 text-white font-bold rounded-xl cursor-pointer text-sm shadow-[0_4px_12px_rgba(0,0,0,0.1)]">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>lightbulb</span> Topics
          </Link>
          <Link to="/progress" className="flex items-center gap-3.5 p-3 text-neutral-400 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer text-sm font-medium">
            <span className="material-symbols-outlined text-[20px]">history</span> History
          </Link>

          {/* Recent Activity */}
          <div className="mt-10 pt-8 border-t border-white/5">
            <span className="font-sans uppercase tracking-[0.2em] text-[9px] text-neutral-600 mb-5 block font-bold">Recent Activity</span>
            <div className="space-y-4">
              <div className="text-[12px] text-neutral-500 hover:text-white transition-colors cursor-pointer truncate flex items-center gap-2 group">
                <span className="w-1 h-1 rounded-full bg-neutral-700 group-hover:bg-white transition-colors"></span> Optimizing Quicksort...
              </div>
              <div className="text-[12px] text-neutral-500 hover:text-white transition-colors cursor-pointer truncate flex items-center gap-2 group">
                <span className="w-1 h-1 rounded-full bg-neutral-700 group-hover:bg-white transition-colors"></span> Recursive depth limits
              </div>
              <div className="text-[12px] text-neutral-500 hover:text-white transition-colors cursor-pointer truncate flex items-center gap-2 group">
                <span className="w-1 h-1 rounded-full bg-neutral-700 group-hover:bg-white transition-colors"></span> Big O of Heapify
              </div>
            </div>
          </div>
        </nav>

        {/* Footer */}
        <div className="pt-8 border-t border-white/5 space-y-6">
          <Link to="/settings" className="flex items-center gap-3.5 text-neutral-400 hover:text-white transition-colors cursor-pointer text-sm font-medium">
            <span className="material-symbols-outlined text-[20px]">settings</span> Settings
          </Link>
          <div className="flex items-center gap-3.5 p-1">
            <img alt="Student" className="w-10 h-10 rounded-xl border border-white/10 object-cover" src="https://api.dicebear.com/7.x/avataaars/svg?seed=student"/>
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-bold text-white truncate">Student</span>
              <span className="text-[9px] text-neutral-500 uppercase tracking-widest font-bold">ID: 8821</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ========== MAIN CONTENT ========== */}
      <main className="flex-1 w-full lg:ml-64 px-6 sm:px-8 lg:px-10 py-8 lg:py-12 bg-transparent relative overflow-x-hidden">
        <div className="w-full max-w-6xl mx-auto">
          <header className="mb-16">
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tighter text-white mb-6">
              Choose a Topic
            </h1>
            <p className="text-xl text-neutral-400 max-w-2xl font-medium leading-relaxed">
              Master DSA and aptitude through guided Socratic dialogue and interactive practice.
            </p>
          </header>

          <div className="flex items-center gap-12 mb-12 border-b border-white/5">
            <button
              onClick={() => setMode('dsa')}
              className={`pb-5 font-bold tracking-widest text-xs uppercase transition-colors ${
                mode === 'dsa'
                  ? 'text-white border-b-2 border-white'
                  : 'text-neutral-500 hover:text-white'
              }`}
            >
              DSA Concepts
            </button>
            <button
              onClick={() => setMode('aptitude')}
              className={`pb-5 font-bold tracking-widest text-xs uppercase transition-colors ${
                mode === 'aptitude'
                  ? 'text-white border-b-2 border-white'
                  : 'text-neutral-500 hover:text-white'
              }`}
            >
              Aptitude Tests
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filtered.map((topic, index) => (
              <TopicCard
                key={topic.id}
                id={topic.id}
                title={topic.title}
                description={topic.description}
                category={topic.category || 'Algorithms'}
                difficulty={topic.difficulty || 'Intermediate'}
                icon={topic.icon || 'search'}
                imageUrl={topic.imageUrl}
                assessmentCount={topic.assessmentCount || 0}
                assessmentTime={topic.assessmentTime || '30 mins'}
                averageScore={topic.averageScore || 0}
                isWide={index === filtered.length - 1 && filtered.length % 2 === 1}
                assessmentNote={proctoringNotes[topic.id]}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
