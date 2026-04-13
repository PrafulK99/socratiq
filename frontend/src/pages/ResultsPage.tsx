import { useLocation, Link } from 'react-router-dom';

interface ResultState {
  topicId?: string;
  mcqAnswers?: Record<string, number>;
  codingSolutions?: Record<string, string>;
  hasCodings?: boolean;
  score?: number;
  maxScore?: number;
  percentage?: number;
}

export function ResultsPage() {
  const location = useLocation();
  const state = location.state as ResultState | null;

  const mcqCount = state?.mcqAnswers ? Object.keys(state.mcqAnswers).length : 0;
  const codingCount = state?.codingSolutions ? Object.keys(state.codingSolutions).length : 0;
  const hasCoding = state?.hasCodings !== false;

  const backendScore = typeof state?.score === 'number' ? state.score : null;
  const backendMaxScore = typeof state?.maxScore === 'number' ? state.maxScore : null;
  const backendPercentage = typeof state?.percentage === 'number' ? state.percentage : null;

  const mcqScore = backendScore ?? Math.round(mcqCount * 0.8);
  const codingScore = hasCoding ? Math.round(codingCount * 0.75) : 0;
  const totalScore = backendScore ?? (mcqScore + codingScore);
  const maxPossibleScore = backendMaxScore ?? (hasCoding ? 14 : 10);
  const overallPercentage = backendPercentage ?? (maxPossibleScore > 0 ? Math.round((totalScore / maxPossibleScore) * 100) : 0);

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="fixed top-0 w-full z-50 bg-black/60 backdrop-blur-2xl border-b border-white/5 flex justify-between items-center px-6 py-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-7 h-7 bg-white flex items-center justify-center rounded-lg rotate-3 group-hover:rotate-0 transition-transform duration-500">
              <span className="text-black font-black text-sm">S</span>
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">SocratiqAI</span>
          </div>
          <div className="h-4 w-[1px] bg-white/10"></div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-on-surface-variant">Assessment Results</span>
        </div>
      </header>

      <main className="min-h-screen pt-24 pb-20 px-6 flex flex-col items-center justify-start max-w-4xl mx-auto">
        <div className="w-full space-y-8">
          <div className="space-y-3 text-center">
            <h1 className="text-5xl font-black tracking-tight text-white">Assessment Complete</h1>
            <p className="text-on-surface-variant">Your assessment has been evaluated</p>
          </div>

          <div
            className="p-8 rounded-2xl relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div className="relative z-10 text-center space-y-4">
              <div className="inline-flex items-center justify-center">
                <div className="relative w-32 h-32">
                  <svg className="transform -rotate-90 w-32 h-32" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                    <circle
                      cx="60"
                      cy="60"
                      r="54"
                      fill="none"
                      stroke="white"
                      strokeWidth="8"
                      strokeDasharray={`${(overallPercentage / 100) * 2 * Math.PI * 54} ${2 * Math.PI * 54}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-4xl font-black text-white">{overallPercentage}%</p>
                      <p className="text-xs text-on-surface-variant uppercase tracking-widest">Score</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-4">
                <p className="text-xl text-white font-semibold">{totalScore} / {maxPossibleScore} points</p>
              </div>
            </div>
          </div>

          <div className={`grid grid-cols-1 ${hasCoding ? 'md:grid-cols-2' : ''} gap-6`}>
            <div
              className="p-6 rounded-2xl border-white/10"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="material-symbols-outlined text-2xl text-blue-400">quiz</span>
                <div>
                  <h3 className="text-lg font-bold text-white">Multiple Choice</h3>
                  <p className="text-xs text-on-surface-variant uppercase tracking-widest">Questions</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-4xl font-black text-white">{mcqScore}</span>
                  <span className="text-on-surface-variant text-sm">/{hasCoding ? '10' : maxPossibleScore}</span>
                </div>
                <p className="text-xs text-on-surface-variant">{mcqCount} questions attempted</p>
              </div>
            </div>

            {hasCoding && (
              <div
                className="p-6 rounded-2xl border-white/10"
                style={{
                  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="material-symbols-outlined text-2xl text-green-400">code</span>
                  <div>
                    <h3 className="text-lg font-bold text-white">Coding Problems</h3>
                    <p className="text-xs text-on-surface-variant uppercase tracking-widest">Problems</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-end">
                    <span className="text-4xl font-black text-white">{codingScore}</span>
                    <span className="text-on-surface-variant text-sm">/4</span>
                  </div>
                  <p className="text-xs text-on-surface-variant">{codingCount} problems solved</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-4 justify-center pt-4">
            <Link to="/topics" className="px-8 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/20 transition-all">
              Back to Topics
            </Link>
            <Link to="/student" className="px-8 py-3 rounded-xl bg-white text-black font-black hover:bg-white/90 transition-all shadow-lg">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

