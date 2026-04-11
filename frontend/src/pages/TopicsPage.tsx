import { useEffect, useState } from 'react';
import { SideNav } from '../components/SideNav';
import { TopicCard } from '../components/TopicCard';
import { MobileBottomNav } from '../components/MobileBottomNav';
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
}

export function TopicsPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [mode, setMode] = useState<'dsa' | 'aptitude'>('dsa');

  useEffect(() => {
    apiFetch<{ topics: Topic[] }>('/topics').then((data) => setTopics(data.topics));
  }, []);

  const filtered = topics.filter((t) => t.mode === mode);

  return (
    <div className="min-h-screen bg-black">
      <SideNav />

      <main className="lg:pl-72 pt-28 min-h-screen">
        <div className="max-w-6xl mx-auto px-8 pb-20">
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
                isWide={index === filtered.length - 1 && filtered.length % 2 === 1}
              />
            ))}
          </div>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
