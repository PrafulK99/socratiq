import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { TopicMeta } from '../lib/topicCatalog';

export function TopicsPage() {
  const navigate = useNavigate();
  const [selectedTopic, setSelectedTopic] = useState<TopicMeta | null>(null);

  // Get all topics from the catalog
  const allTopics: TopicMeta[] = [
    {
      key: 'binary-search',
      label: 'Binary Search',
      category: 'dsa',
      sidebarId: 'topic-1',
      conceptText: 'Binary search divides a sorted array in half to find elements efficiently.',
      videoUrl: 'https://youtu.be/TbbSJrY5GqQ?si=-n9nxAhf4UZuEpO1',
    },
    {
      key: 'two-pointers',
      label: 'Two Pointers',
      category: 'dsa',
      sidebarId: 'topic-2',
      conceptText: 'Two pointers uses two indices moving through a structure to solve problems efficiently.',
      videoUrl: 'https://youtu.be/qYEjR6M0wSk?si=ls9GMCnWvfpWqM_K',
    },
    {
      key: 'sliding-window',
      label: 'Sliding Window',
      category: 'dsa',
      sidebarId: 'topic-3',
      conceptText: 'Sliding window maintains a moving range to compute answers over contiguous segments.',
      videoUrl: 'https://youtu.be/XwG5cozqfaM?si=8Iqo0KbTZurg-9Bk',
    },
    {
      key: 'merge-sort',
      label: 'Merge Sort',
      category: 'dsa',
      sidebarId: 'topic-4',
      conceptText: 'Merge sort uses divide and conquer to sort arrays in O(n log n) time.',
      videoUrl: 'https://youtu.be/cQDtOBTy7_Y?si=DvYq2KUwiI3d5K7x',
    },
    {
      key: 'dynamic-programming',
      label: 'Dynamic Programming',
      category: 'dsa',
      sidebarId: 'topic-1',
      conceptText: 'Dynamic programming solves overlapping subproblems using memoization.',
      videoUrl: 'https://youtu.be/Z8USYkiRvZw?si=HkQhrdXuxWrFxtLe',
    },
    {
      key: 'percentages',
      label: 'Percentages',
      category: 'aptitude',
      sidebarId: 'topic-5',
      conceptText: 'Percentages express parts of a whole as fractions of 100.',
      videoUrl: 'https://www.youtube.com/live/DGsaIWmzFIM?si=Tr6FrbewlMuyKMMy',
    },
    {
      key: 'time-work',
      label: 'Time & Work',
      category: 'aptitude',
      sidebarId: 'topic-6',
      conceptText: 'Time and work problems involve calculating rates and combined efforts.',
      videoUrl: 'https://www.youtube.com/live/ku68fP7L9ZI?si=YlO26sGWyY9V-QFg',
    },
    {
      key: 'profit-loss',
      label: 'Profit & Loss',
      category: 'aptitude',
      sidebarId: 'topic-5',
      conceptText: 'Profit and loss calculations determine financial gains or losses.',
      videoUrl: 'https://youtu.be/5VsvQRwMUG4?si=9xyTGycV0AMBa2Kz',
    },
  ];

  const dsaTopics = allTopics.filter(t => t.category === 'dsa');
  const aptitudeTopics = allTopics.filter(t => t.category === 'aptitude');

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Background Accents */}
      <div className="fixed top-[-10%] right-[-10%] w-[600px] h-[600px] bg-white/[0.03] rounded-full blur-[140px] -z-10 pointer-events-none"></div>
      <div className="fixed bottom-[-10%] left-[20%] w-[500px] h-[500px] bg-white/[0.02] rounded-full blur-[120px] -z-10 pointer-events-none"></div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 backdrop-blur-3xl" style={{ background: 'rgba(0, 0, 0, 0.7)' }}>
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-6 flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-all border border-white/5 text-neutral-400 hover:text-white"
          >
            <span className="material-symbols-outlined text-xl">arrow_back</span>
          </button>
          <div>
            <h1 className="text-4xl font-black tracking-tight text-white">Topic Catalog</h1>
            <p className="text-sm text-neutral-400 mt-1">Master concepts through learning & assessments</p>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-16 space-y-20">
        {/* DSA Section */}
        <section>
          <div className="flex items-center gap-3 mb-10">
            <div className="w-3 h-3 rounded-full bg-blue-400 shadow-[0_0_20px_rgba(96,165,250,0.5)]"></div>
            <h2 className="text-3xl font-black tracking-tight text-white">Data Structures & Algorithms</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dsaTopics.map((topic) => (
              <button
                key={topic.key}
                onClick={() => setSelectedTopic(topic)}
                className="group glass-panel p-8 rounded-[2rem] border border-white/10 hover:border-white/20 hover:bg-white/[0.06] transition-all overflow-hidden relative"
                style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(12px)' }}
              >
                {/* Card Glow on Hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: 'radial-gradient(circle at top right, rgba(96, 165, 250, 0.1), transparent)' }}></div>
                
                <div className="relative z-10 space-y-4">
                  {/* Icon */}
                  <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-white/10 transition-all">
                    <span className="material-symbols-outlined text-2xl text-blue-400">code</span>
                  </div>

                  {/* Title */}
                  <div>
                    <h3 className="text-lg font-black text-white group-hover:text-white transition-colors">
                      {topic.label}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-neutral-400 line-clamp-2 leading-relaxed">
                    {topic.conceptText}
                  </p>

                  {/* Arrow */}
                  <div className="pt-4 flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-neutral-500">View Details</span>
                    <span className="material-symbols-outlined text-neutral-600 group-hover:text-neutral-400 transition-colors translate-x-0 group-hover:translate-x-1 transform transition-transform">
                      arrow_forward
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Aptitude Section */}
        <section>
          <div className="flex items-center gap-3 mb-10">
            <div className="w-3 h-3 rounded-full bg-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.5)]"></div>
            <h2 className="text-3xl font-black tracking-tight text-white">Aptitude Skills</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {aptitudeTopics.map((topic) => (
              <button
                key={topic.key}
                onClick={() => setSelectedTopic(topic)}
                className="group glass-panel p-8 rounded-[2rem] border border-white/10 hover:border-white/20 hover:bg-white/[0.06] transition-all overflow-hidden relative"
                style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(12px)' }}
              >
                {/* Card Glow on Hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: 'radial-gradient(circle at top right, rgba(168, 85, 247, 0.1), transparent)' }}></div>
                
                <div className="relative z-10 space-y-4">
                  {/* Icon */}
                  <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-white/10 transition-all">
                    <span className="material-symbols-outlined text-2xl text-purple-400">psychology</span>
                  </div>

                  {/* Title */}
                  <div>
                    <h3 className="text-lg font-black text-white group-hover:text-white transition-colors">
                      {topic.label}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-neutral-400 line-clamp-2 leading-relaxed">
                    {topic.conceptText}
                  </p>

                  {/* Arrow */}
                  <div className="pt-4 flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-neutral-500">View Details</span>
                    <span className="material-symbols-outlined text-neutral-600 group-hover:text-neutral-400 transition-colors translate-x-0 group-hover:translate-x-1 transform transition-transform">
                      arrow_forward
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* Topic Details Modal */}
      {selectedTopic && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedTopic(null)}
          style={{ background: 'rgba(0, 0, 0, 0.7)' }}
        >
          <div
            className="glass-panel rounded-[2rem] border border-white/15 max-w-2xl w-full p-12 shadow-2xl space-y-8 relative transform transition-all"
            onClick={(e) => e.stopPropagation()}
            style={{ background: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(24px)' }}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedTopic(null)}
              className="absolute top-6 right-6 w-10 h-10 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white transition-all flex items-center justify-center border border-white/5"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>

            {/* Topic Header */}
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                <span className="material-symbols-outlined text-sm" style={{ color: selectedTopic.category === 'dsa' ? '#60A5FA' : '#A855F7' }}>
                  {selectedTopic.category === 'dsa' ? 'code' : 'psychology'}
                </span>
                <span className="text-xs uppercase tracking-[0.2em] font-bold text-neutral-400">
                  {selectedTopic.category === 'dsa' ? 'DSA' : 'Aptitude'}
                </span>
              </div>
              <h2 className="text-5xl font-black tracking-tight text-white leading-tight">{selectedTopic.label}</h2>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-white/10 via-white/20 to-white/10"></div>

            {/* Concept Description */}
            <div className="space-y-3">
              <h3 className="text-sm uppercase tracking-[0.2em] font-bold text-white/60">Core Concept</h3>
              <p className="text-neutral-300 leading-relaxed text-base">
                {selectedTopic.conceptText}
              </p>
            </div>

            {/* Video Link */}
            {selectedTopic.videoUrl && (
              <div className="space-y-3">
                <h3 className="text-sm uppercase tracking-[0.2em] font-bold text-white/60">Learning Resource</h3>
                <a
                  href={selectedTopic.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 hover:border-white/20 text-white transition-all active:scale-95"
                >
                  <span className="material-symbols-outlined">play_circle</span>
                  <span className="font-semibold text-sm">Watch Video Explanation</span>
                </a>
              </div>
            )}

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-white/10 via-white/20 to-white/10"></div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={() => {
                  setSelectedTopic(null);
                  navigate(`/chat/${selectedTopic.key}`);
                }}
                className="flex-1 px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 hover:border-white/20 text-white font-bold uppercase text-xs tracking-[0.2em] transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-base">chat</span>
                Learning Session
              </button>
              <button
                onClick={() => {
                  setSelectedTopic(null);
                  navigate(`/assessment/${selectedTopic.key}`);
                }}
                className="flex-1 px-6 py-4 rounded-xl bg-white hover:bg-white/90 text-black font-bold uppercase text-xs tracking-[0.2em] transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg"
              >
                <span className="material-symbols-outlined text-base">quiz</span>
                Take Assessment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
