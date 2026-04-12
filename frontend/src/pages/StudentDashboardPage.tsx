import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Celebration } from '../components/Celebration';
import { getStudentDashboard, calculatePracticeStreak, type StudentDashboardData } from '../services/dashboardApi';
import { apiFetch } from '../lib/api';

interface TopicResource {
  id: string;
  title: string;
}

export function StudentDashboardPage() {
  const [showCelebration, setShowCelebration] = useState(false);
  const [dashboardData, setDashboardData] = useState<StudentDashboardData | null>(null);
  const [totalTopics, setTotalTopics] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const { signOut, user } = useAuth();

  const userName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email?.split('@')[0] ||
    'Student';

  const avatarUrl =
    (user?.user_metadata?.avatar_url as string | undefined) ||
    (user?.user_metadata?.picture as string | undefined) ||
    'https://api.dicebear.com/7.x/avataaars/svg?seed=student';

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  useEffect(() => {
    const shouldShow = localStorage.getItem('socratiq-show-welcome') === '1';
    if (shouldShow) {
      setShowCelebration(true);
      localStorage.removeItem('socratiq-show-welcome');
    }
  }, []);

  const fetchDashboard = useCallback(async () => {
    try {
      setError(null);
      const [dashboard, topicsResp] = await Promise.all([
        getStudentDashboard(),
        apiFetch<{ topics: TopicResource[] }>('/topics'),
      ]);

      setDashboardData(dashboard);
      setTotalTopics(topicsResp?.topics?.length || 0);
    } catch (err: any) {
      console.error('Failed to load dashboard data:', err);
      setError(err?.message || 'Failed to load student insight.');
      setDashboardData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();

    const refreshTimer = window.setInterval(fetchDashboard, 15000);
    const onFocus = () => fetchDashboard();
    window.addEventListener('focus', onFocus);

    return () => {
      window.clearInterval(refreshTimer);
      window.removeEventListener('focus', onFocus);
    };
  }, [fetchDashboard]);

  const readinessScore = dashboardData?.readinessScore || 0;
  const totalAttempts = dashboardData?.totalAttempts || 0;
  const totalCorrect = dashboardData?.totalCorrect || 0;
  const practiceStreak = Math.max(1, dashboardData ? calculatePracticeStreak(dashboardData) : 1);
  const strengths = dashboardData?.strengths || [];
  const weakTopics = dashboardData?.weakTopics || [];
  const topicStats = dashboardData?.topics || [];

  const curriculumProgress = useMemo(() => {
    if (!totalTopics) return 0;
    return Math.min(100, Math.round((topicStats.length / totalTopics) * 100));
  }, [topicStats.length, totalTopics]);

  const recommendedTopic = useMemo(() => {
    if (weakTopics.length > 0) return weakTopics[0];
    if (topicStats.length > 0) {
      const sorted = [...topicStats].sort((a, b) => a.accuracy - b.accuracy);
      return sorted[0]?.topic || null;
    }
    return null;
  }, [topicStats, weakTopics]);

  return (
    <div className="min-h-screen bg-background text-on-surface flex">
      {showCelebration && <Celebration onComplete={() => setShowCelebration(false)} />}

      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 bg-black/40 backdrop-blur-3xl flex-col p-8 z-50 border-r border-white/5 overflow-y-auto">
        <div className="mb-12">
          <span className="text-2xl font-black tracking-tighter text-white">SocratiqAI</span>
          <div className="font-sans uppercase tracking-[0.2em] text-[9px] text-neutral-500 mt-1.5 font-bold">Premium Plan</div>
        </div>

        <Link to="/chat" className="gradient-primary text-black font-extrabold text-[13px] py-4 rounded-xl flex items-center justify-center gap-2 mb-10 hover:brightness-110 active:scale-[0.98] transition-all w-full" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #d4d4d4 100%)' }}>
          <span className="material-symbols-outlined text-[20px] font-bold">add</span>
          NEW CHAT
        </Link>

        <nav className="flex-1 space-y-1.5 overflow-y-auto pr-2">
          <Link to="/chat" className="flex items-center gap-3.5 p-3 text-neutral-400 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer text-sm font-medium">
            <span className="material-symbols-outlined text-[20px]">chat</span> Chat
          </Link>
          <div className="flex items-center gap-3.5 p-3 bg-white/10 text-white font-bold rounded-xl cursor-pointer text-sm">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>dashboard</span> Dashboard
          </div>
          <Link to="/topics" className="flex items-center gap-3.5 p-3 text-neutral-400 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer text-sm font-medium">
            <span className="material-symbols-outlined text-[20px]">lightbulb</span> Topics
          </Link>
        </nav>

        <div className="pt-8 border-t border-white/5 space-y-6">
          <div className="flex items-center gap-3.5 p-1">
            <img alt={userName} className="w-10 h-10 rounded-xl border border-white/10 object-cover" src={avatarUrl} />
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-bold text-white truncate">{userName}</span>
              <span className="text-[9px] text-neutral-500 uppercase tracking-widest font-bold">{user?.email || 'Signed in user'}</span>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="w-full py-2 rounded-lg border border-white/15 text-white/80 hover:text-white hover:bg-white/10 transition-all text-xs font-bold uppercase tracking-widest">
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 w-full lg:ml-64 px-6 sm:px-8 lg:px-10 py-8 lg:py-12 bg-transparent relative overflow-x-hidden">
        <div className="w-full max-w-6xl mx-auto">
          <header className="mb-10">
            <h1 className="text-3xl lg:text-[4rem] font-black tracking-[-0.05em] text-white leading-tight lg:leading-[0.9] mb-3">Student Insight</h1>
            <p className="text-neutral-400 text-base lg:text-lg font-medium max-w-xl tracking-tight">Live analytics from your learning and assessment activity.</p>
          </header>

          {loading && <div className="text-sm text-neutral-400 mb-8">Loading live dashboard data...</div>}
          {error && !loading && <div className="text-sm text-red-300 mb-8 bg-red-500/10 border border-red-500/20 rounded-xl p-4">{error}</div>}

          <div className="grid grid-cols-12 gap-6 lg:gap-8">
            <div className="col-span-12 lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-panel p-10 rounded-[2.5rem] flex flex-col justify-between min-h-[220px]" style={{ background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                <span className="font-sans uppercase tracking-[0.2em] text-[10px] text-neutral-500 font-extrabold">Accuracy Rate</span>
                <div>
                  <div className="text-5xl lg:text-6xl font-black text-white tracking-tighter">{readinessScore}<span className="text-2xl lg:text-3xl text-neutral-500">%</span></div>
                  <div className="text-[12px] text-emerald-400 mt-3 font-bold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px]">trending_up</span>
                    Based on {totalAttempts} attempts
                  </div>
                </div>
              </div>

              <div className="glass-panel p-10 rounded-[2.5rem] flex flex-col justify-between min-h-[220px]" style={{ background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                <span className="font-sans uppercase tracking-[0.2em] text-[10px] text-neutral-500 font-extrabold">Solved Problems</span>
                <div>
                  <div className="text-5xl lg:text-6xl font-black text-white tracking-tighter">{totalCorrect}</div>
                  <div className="text-[12px] text-neutral-500 mt-3 font-bold">Total Correct: {totalCorrect} of {totalAttempts}</div>
                </div>
              </div>

              <div className="glass-panel p-10 rounded-[2.5rem] flex flex-col justify-between min-h-[220px]" style={{ background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                <span className="font-sans uppercase tracking-[0.2em] text-[10px] text-neutral-500 font-extrabold">Practice Streak</span>
                <div>
                  <div className="text-5xl lg:text-6xl font-black text-white tracking-tighter">{String(practiceStreak).padStart(2, '0')}<span className="text-2xl lg:text-3xl text-neutral-500"> days</span></div>
                  <div className="text-[12px] text-neutral-500 mt-3 font-bold">Estimated days active</div>
                </div>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-4 glass-panel p-8 lg:p-10 rounded-2xl lg:rounded-[2.5rem]" style={{ background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
              <h3 className="text-2xl font-black tracking-tight text-white mb-6">Assessment Progress</h3>
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-xs text-neutral-400 uppercase tracking-widest font-bold mb-2">
                    <span>Curriculum Coverage</span>
                    <span>{curriculumProgress}%</span>
                  </div>
                  <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-white rounded-full" style={{ width: `${curriculumProgress}%` }}></div>
                  </div>
                </div>
                <div className="text-sm text-neutral-300">Topics attempted: {topicStats.length} / {totalTopics || 0}</div>
                <div className="text-sm text-neutral-300">Assessments attempted: {totalAttempts}</div>
                <div className="text-sm text-neutral-300">Readiness Score: {readinessScore}%</div>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-7 space-y-6">
              <div className="glass-panel p-8 rounded-2xl" style={{ background: 'rgba(255, 255, 255, 0.06)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.12)' }}>
                <h4 className="font-sans uppercase tracking-[0.2em] text-[10px] font-black text-red-300 mb-5">Weak Parts / Weak Topics</h4>
                {weakTopics.length > 0 ? (
                  <div className="space-y-3">
                    {weakTopics.map((topic) => {
                      const normalized = topic.toLowerCase();
                      const suggestion = normalized.includes('time and work') || normalized.includes('time-work')
                        ? 'Revise one-day work, LCM method, and combined-work equations with 5 timed questions.'
                        : normalized.includes('percentage')
                          ? 'Practice percentage increase/decrease and reverse-percentage problems with formula drills.'
                          : normalized.includes('binary search')
                            ? 'Revisit sorted-array condition, low/high updates, and edge-case dry runs.'
                            : normalized.includes('merge sort')
                              ? 'Focus on merge step tracing and recursion split/merge order with small arrays.'
                              : 'Repeat core concepts, then solve 5 medium questions with step-by-step reasoning.';

                      return (
                        <div key={topic} className="rounded-xl border border-red-500/25 bg-red-500/10 p-3">
                          <p className="text-xs font-bold text-red-200">Weak Topic: {topic}</p>
                          <p className="text-[11px] text-red-100/90 mt-1">Suggestion: {suggestion}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-neutral-400 text-sm">No weak parts / weak topics detected yet.</p>
                )}
              </div>

              <div className="glass-panel p-8 rounded-2xl" style={{ background: 'rgba(255, 255, 255, 0.06)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.12)' }}>
                <h4 className="font-sans uppercase tracking-[0.2em] text-[10px] font-black text-emerald-300 mb-5">Strength Areas</h4>
                {strengths.length > 0 ? (
                  <div className="flex flex-wrap gap-3">
                    {strengths.map((topic) => (
                      <span key={topic} className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-200 border border-emerald-500/25">Strong Topic: {topic}</span>
                    ))}
                  </div>
                ) : (
                  <p className="text-neutral-400 text-sm">No strong topics yet. Keep practicing.</p>
                )}
              </div>
            </div>

            <div className="col-span-12 lg:col-span-5">
              <div className="glass-panel p-8 rounded-2xl h-full" style={{ background: 'rgba(255, 255, 255, 0.06)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.12)' }}>
                <h4 className="font-sans uppercase tracking-[0.2em] text-[10px] font-black text-neutral-500 mb-6">Live Topic Performance</h4>
                {topicStats.length > 0 ? (
                  <div className="space-y-5">
                    {topicStats.slice(0, 5).map((topic) => {
                      const pct = Math.round(topic.accuracy * 100);
                      return (
                        <div key={topic.topic}>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-white font-semibold">{topic.topic}</span>
                            <span className="text-neutral-300">{pct}%</span>
                          </div>
                          <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-white rounded-full" style={{ width: `${pct}%` }}></div>
                          </div>
                          <div className="text-[11px] text-neutral-500 mt-1">Attempts: {topic.attempts} | Correct: {topic.correct}</div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-neutral-400 text-sm">No live topic data yet. Solve a few questions to start tracking.</p>
                )}
              </div>
            </div>

            <div className="col-span-12">
              <div className="glass-panel p-8 lg:p-10 rounded-2xl" style={{ background: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <span className="font-sans uppercase tracking-[0.3em] text-[10px] font-black text-white/40 mb-5 block">Engine Recommended Action</span>
                <h2 className="text-2xl lg:text-4xl font-black tracking-tight text-white leading-tight">
                  {recommendedTopic
                    ? `Focus next on ${recommendedTopic} to improve your weakest area.`
                    : 'Start practicing a topic to unlock personalized recommendations.'}
                </h2>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}





