import { useNavigate } from 'react-router-dom';
import type { TopicMeta } from '../lib/topicCatalog';

export function TopicsPage() {
  const navigate = useNavigate();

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

  const renderCategory = (title: string, categoryColor: string, topics: TopicMeta[]) => (
    <div className="mb-16">
      <div className="flex items-center gap-3 mb-8">
        <div className={`w-4 h-4 rounded-full ${categoryColor}`}></div>
        <h2 className="text-2xl font-black text-white">{title}</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {topics.map((topic) => (
          <button
            key={topic.key}
            onClick={() => navigate(`/chat/${topic.key}`)}
            className="p-6 rounded-xl bg-neutral-800 border border-neutral-700 hover:border-neutral-600 hover:bg-neutral-750 transition-all group text-left"
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-lg font-bold text-white group-hover:text-neutral-100 transition-colors flex-1">
                {topic.label}
              </h3>
              <span className="material-symbols-outlined text-neutral-500 group-hover:text-neutral-400 transition-colors flex-shrink-0 ml-2">
                arrow_forward
              </span>
            </div>
            <p className="text-sm text-neutral-400 leading-relaxed">
              {topic.conceptText}
            </p>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="bg-neutral-900 text-white min-h-screen">
      {/* Header with Back Button */}
      <header className="sticky top-0 z-30 bg-neutral-800/80 backdrop-blur-xl border-b border-neutral-800 px-8 py-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-neutral-700 text-neutral-400 hover:text-white transition-all"
            title="Go back"
          >
            <span className="material-symbols-outlined text-2xl">arrow_back</span>
          </button>
          <h1 className="text-3xl font-black">All Topics</h1>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-8 py-12">
        {renderCategory('📊 Data Structures & Algorithms', 'bg-blue-500', dsaTopics)}
        {renderCategory('📈 Aptitude', 'bg-purple-500', aptitudeTopics)}
      </main>
    </div>
  );
}
