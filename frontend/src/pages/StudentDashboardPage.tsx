import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppTopNav } from '../components/AppTopNav';
import { SideNav } from '../components/SideNav';
import { apiFetch } from '../lib/api';

interface StudentDashboardData {
  totalAttempts: number;
  totalCorrect: number;
  readinessScore: number;
  strengths: string[];
  weakTopics: string[];
  topics: Array<{ topic: string; attempts: number; correct: number; accuracy: number }>;
}

interface AnalysisData {
  weakTopics: string[];
  strengths: string[];
  readinessScore: number;
  recommendation: string;
}

export function StudentDashboardPage() {
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<StudentDashboardData>('/dashboard/student'),
      apiFetch<AnalysisData>('/analyze', { method: 'POST', body: JSON.stringify({}) }),
    ])
      .then(([dashboard, analysisData]) => {
        setData(dashboard);
        setAnalysis(analysisData);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg">Loading dashboard...</p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-black">
      <AppTopNav />
      <SideNav />

      <main className="pt-28 lg:pl-72 pr-6 pb-12 min-h-screen">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header Section */}
          <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div>
              <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tighter text-white mb-2">
                Student Dashboard
              </h1>
              <p className="text-xl text-neutral-400 font-medium">Track your progress and weak areas.</p>
            </div>
            <Link
              to="/topics"
              className="bg-white text-black px-8 py-4 rounded-full font-bold uppercase tracking-widest text-sm hover:scale-[1.05] transition-all active:scale-95 shadow-lg shadow-white/10 whitespace-nowrap"
            >
              Choose Topic
            </Link>
          </header>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-8 rounded-3xl">
              <p className="text-neutral-400 text-sm uppercase tracking-widest font-semibold mb-3">
                Total Attempts
              </p>
              <p className="text-5xl font-bold text-white">{data?.totalAttempts ?? 0}</p>
            </div>
            <div className="glass-panel p-8 rounded-3xl">
              <p className="text-neutral-400 text-sm uppercase tracking-widest font-semibold mb-3">
                Correct
              </p>
              <p className="text-5xl font-bold text-white">{data?.totalCorrect ?? 0}</p>
            </div>
            <div className="glass-panel p-8 rounded-3xl">
              <p className="text-neutral-400 text-sm uppercase tracking-widest font-semibold mb-3">
                Readiness
              </p>
              <p className="text-5xl font-bold text-white">{data?.readinessScore ?? 0}%</p>
            </div>
          </div>

          {/* Weak Topics & Strengths */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-8 rounded-3xl">
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-widest text-sm">
                Weak Topics
              </h3>
              <ul className="space-y-3">
                {data?.weakTopics?.length ? (
                  data.weakTopics.map((t) => (
                    <li key={t} className="flex items-center gap-3 text-neutral-300">
                      <span className="w-2 h-2 rounded-full bg-white/50"></span>
                      {t}
                    </li>
                  ))
                ) : (
                  <li className="text-neutral-400 italic">None yet</li>
                )}
              </ul>
            </div>
            <div className="glass-panel p-8 rounded-3xl">
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-widest text-sm">
                Strengths
              </h3>
              <ul className="space-y-3">
                {data?.strengths?.length ? (
                  data.strengths.map((t) => (
                    <li key={t} className="flex items-center gap-3 text-neutral-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      {t}
                    </li>
                  ))
                ) : (
                  <li className="text-neutral-400 italic">Build some momentum</li>
                )}
              </ul>
            </div>
          </div>

          {/* Recommendation */}
          {analysis && (
            <div className="glass-panel p-8 rounded-3xl">
              <h3 className="text-sm uppercase tracking-widest text-neutral-400 font-semibold mb-4">
                Recommendation
              </h3>
              <p className="text-lg text-neutral-200 leading-relaxed">{analysis.recommendation}</p>
            </div>
          )}

          {/* Topic Accuracy */}
          <div className="glass-panel p-8 rounded-3xl">
            <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-widest text-sm">
              Topic Accuracy
            </h3>
            <div className="space-y-4">
              {data?.topics?.length ? (
                data.topics.map((t) => (
                  <div key={t.topic} className="flex items-center justify-between pb-4 border-b border-white/5 last:border-0">
                    <span className="text-neutral-300 font-medium">{t.topic}</span>
                    <div className="flex items-center gap-4">
                      <div className="w-32 bg-white/10 rounded-full h-2">
                        <div
                          className="bg-white h-2 rounded-full transition-all duration-500"
                          style={{ width: `${Math.round(t.accuracy * 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-white font-bold text-lg w-12 text-right">
                        {Math.round(t.accuracy * 100)}%
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-neutral-400 italic">No attempts yet.</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
