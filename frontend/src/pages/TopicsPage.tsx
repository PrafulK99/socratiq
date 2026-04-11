import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';

interface Topic {
  id: string;
  mode: 'dsa' | 'aptitude';
  title: string;
  description: string;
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
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl font-bold">Choose a Topic</h1>
          <p className="text-slate-600">DSA and aptitude topics with guided practice.</p>
        </header>

        <div className="flex gap-2">
          <button
            className={`px-4 py-2 rounded-lg border ${mode === 'dsa' ? 'bg-black text-white' : ''}`}
            onClick={() => setMode('dsa')}
          >
            DSA
          </button>
          <button
            className={`px-4 py-2 rounded-lg border ${mode === 'aptitude' ? 'bg-black text-white' : ''}`}
            onClick={() => setMode('aptitude')}
          >
            Aptitude
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((topic) => (
            <div key={topic.id} className="border rounded-xl p-5 shadow-sm">
              <h3 className="text-lg font-semibold">{topic.title}</h3>
              <p className="text-sm text-slate-600 mb-3">{topic.description}</p>
              <div className="flex gap-2">
                <Link className="text-sm font-semibold text-white bg-black px-4 py-2 rounded-lg" to={`/chat/${topic.id}`}>
                  Start Tutor
                </Link>
                <Link className="text-sm font-semibold border px-4 py-2 rounded-lg" to={`/assessment/${topic.id}`}>
                  Assessment
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
