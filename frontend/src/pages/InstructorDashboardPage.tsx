import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';

interface InstructorDashboardData {
  students: Array<{ userId: string; attempts: number; correct: number; accuracy: number }>;
  topics: Array<{ topic: string; attempts: number; correct: number; accuracy: number }>;
  totalStudents: number;
  totalAttempts: number;
}

export function InstructorDashboardPage() {
  const [data, setData] = useState<InstructorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<InstructorDashboardData>('/dashboard/instructor')
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8">Loading instructor analytics...</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold">Instructor Dashboard</h1>
          <p className="text-slate-600">Monitor student progress and topic trends.</p>
        </header>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl p-4 shadow">
            <p className="text-sm text-slate-500">Total Students</p>
            <p className="text-2xl font-bold">{data?.totalStudents ?? 0}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow">
            <p className="text-sm text-slate-500">Total Attempts</p>
            <p className="text-2xl font-bold">{data?.totalAttempts ?? 0}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow">
          <h3 className="font-semibold mb-3">Students</h3>
          <div className="space-y-2 text-sm">
            {data?.students?.length ? (
              data.students.map((s) => (
                <div key={s.userId} className="flex items-center justify-between">
                  <span>{s.userId.slice(0, 8)}...</span>
                  <span className="font-semibold">{s.accuracy}%</span>
                </div>
              ))
            ) : (
              <p className="text-slate-500">No student data yet.</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow">
          <h3 className="font-semibold mb-3">Topic Trends</h3>
          <div className="space-y-2 text-sm">
            {data?.topics?.length ? (
              data.topics.map((t) => (
                <div key={t.topic} className="flex items-center justify-between">
                  <span>{t.topic}</span>
                  <span className="font-semibold">{t.accuracy}%</span>
                </div>
              ))
            ) : (
              <p className="text-slate-500">No topic data yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
