import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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

  if (loading) return <div className="p-8">Loading dashboard...</div>;

  return (
    <div className="min-h-screen bg-amber-50 p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Student Dashboard</h1>
            <p className="text-slate-600">Track your progress and weak areas.</p>
          </div>
          <Link className="bg-black text-white px-4 py-2 rounded-lg" to="/topics">Choose Topic</Link>
        </header>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-4 shadow">
            <p className="text-sm text-slate-500">Total Attempts</p>
            <p className="text-2xl font-bold">{data?.totalAttempts ?? 0}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow">
            <p className="text-sm text-slate-500">Correct</p>
            <p className="text-2xl font-bold">{data?.totalCorrect ?? 0}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow">
            <p className="text-sm text-slate-500">Readiness</p>
            <p className="text-2xl font-bold">{data?.readinessScore ?? 0}%</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl p-4 shadow">
            <h3 className="font-semibold mb-2">Weak Topics</h3>
            <ul className="text-sm text-slate-600 space-y-1">
              {data?.weakTopics?.length ? data.weakTopics.map((t) => <li key={t}>• {t}</li>) : <li>None yet</li>}
            </ul>
          </div>
          <div className="bg-white rounded-xl p-4 shadow">
            <h3 className="font-semibold mb-2">Strengths</h3>
            <ul className="text-sm text-slate-600 space-y-1">
              {data?.strengths?.length ? data.strengths.map((t) => <li key={t}>• {t}</li>) : <li>Build some momentum</li>}
            </ul>
          </div>
        </div>

        {analysis && (
          <div className="bg-white rounded-xl p-4 shadow">
            <h3 className="font-semibold mb-2">Recommendation</h3>
            <p className="text-sm text-slate-600">{analysis.recommendation}</p>
          </div>
        )}

        <div className="bg-white rounded-xl p-4 shadow">
          <h3 className="font-semibold mb-3">Topic Accuracy</h3>
          <div className="space-y-2">
            {data?.topics?.length ? (
              data.topics.map((t) => (
                <div key={t.topic} className="flex items-center justify-between text-sm">
                  <span>{t.topic}</span>
                  <span className="font-semibold">{Math.round(t.accuracy * 100)}%</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No attempts yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
