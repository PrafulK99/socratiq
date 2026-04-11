import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Celebration } from '../components/Celebration';

export function StudentDashboardPage() {
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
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

  return (
    <div className="min-h-screen bg-background text-on-surface flex">
      {showCelebration && <Celebration onComplete={() => setShowCelebration(false)} />}
      {/* ========== SIDEBAR ========== */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 bg-black/40 backdrop-blur-3xl flex-col p-8 z-50 border-r border-white/5 overflow-y-auto">
        {/* Logo */}
        <div className="mb-12">
          <span className="text-2xl font-black tracking-tighter text-white">SocraticAI</span>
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
          <div className="flex items-center gap-3.5 p-3 bg-white/10 text-white font-bold rounded-xl cursor-pointer text-sm shadow-[0_4px_12px_rgba(0,0,0,0.1)]">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>dashboard</span> Dashboard
          </div>
          <Link to="/topics" className="flex items-center gap-3.5 p-3 text-neutral-400 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer text-sm font-medium">
            <span className="material-symbols-outlined text-[20px]">lightbulb</span> Topics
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
            <img alt={userName} className="w-10 h-10 rounded-xl border border-white/10 object-cover" src={avatarUrl}/>
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-bold text-white truncate">{userName}</span>
              <span className="text-[9px] text-neutral-500 uppercase tracking-widest font-bold">{user?.email || 'Signed in user'}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2 rounded-lg border border-white/15 text-white/80 hover:text-white hover:bg-white/10 transition-all text-xs font-bold uppercase tracking-widest"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* ========== MAIN CONTENT ========== */}
      <main className="flex-1 w-full lg:ml-64 px-6 sm:px-8 lg:px-10 py-8 lg:py-12 bg-transparent relative overflow-x-hidden">
        <div className="w-full max-w-6xl mx-auto">
          {/* Background Accents */}
          <div className="fixed top-[-10%] right-[-10%] w-[600px] h-[600px] bg-white/[0.03] rounded-full blur-[140px] -z-10 pointer-events-none"></div>
          <div className="fixed bottom-[-10%] left-[20%] w-[500px] h-[500px] bg-white/[0.02] rounded-full blur-[120px] -z-10 pointer-events-none"></div>

          {/* Header */}
          <header className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between w-full mb-12 lg:mb-16">
          <div className="flex-1">
            <h1 className="text-3xl lg:text-[4rem] font-black tracking-[-0.05em] text-white leading-tight lg:leading-[0.9] mb-3 lg:mb-4">Student Insight</h1>
            <p className="text-neutral-400 text-base lg:text-lg font-medium max-w-xl tracking-tight">AI-curated learning trajectory from your recent sessions.</p>
            {showCelebration && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-emerald-200 text-sm font-semibold">
                Welcome to Socratiq 🚀
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 lg:gap-4 lg:mb-2 order-last lg:order-none">
            <button className="glass-panel w-12 h-12 rounded-xl flex items-center justify-center text-neutral-400 hover:text-white hover:shadow-[0_8px_24px_rgba(255,255,255,0.1)] transition-all active:scale-95" style={{ background: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(24px)' }}>
              <span className="material-symbols-outlined text-[22px]">notifications</span>
            </button>
            <button className="glass-panel w-12 h-12 rounded-xl flex items-center justify-center text-neutral-400 hover:text-white hover:shadow-[0_8px_24px_rgba(255,255,255,0.1)] transition-all active:scale-95" style={{ background: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(24px)' }}>
              <span className="material-symbols-outlined text-[22px]">more_vert</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-12 gap-6 lg:gap-8">
          {/* Stats Row */}
          <div className="col-span-12 lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Accuracy Rate */}
            <div className="glass-panel p-10 rounded-[2.5rem] flex flex-col justify-between min-h-[220px] floating-glass hover:bg-white/[0.06] transition-all" style={{ background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
              <span className="font-sans uppercase tracking-[0.2em] text-[9px] lg:text-[10px] text-neutral-500 font-extrabold">Accuracy Rate</span>
              <div>
                <div className="text-5xl lg:text-6xl font-black text-white tracking-tighter">72<span className="text-2xl lg:text-3xl text-neutral-500">%</span></div>
                <div className="text-[12px] text-emerald-400 mt-3 font-bold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[14px]">trending_up</span> +2.4% vs last week
                </div>
              </div>
            </div>

            {/* Solved Problems */}
            <div className="glass-panel p-10 rounded-[2.5rem] flex flex-col justify-between min-h-[220px] floating-glass hover:bg-white/[0.06] transition-all" style={{ background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
              <span className="font-sans uppercase tracking-[0.2em] text-[9px] lg:text-[10px] text-neutral-500 font-extrabold">Solved Problems</span>
              <div>
                <div className="text-5xl lg:text-6xl font-black text-white tracking-tighter">18</div>
                <div className="text-[12px] text-neutral-500 mt-3 font-bold">Weekly Goal: 25</div>
              </div>
            </div>

            {/* Practice Streak */}
            <div className="glass-panel p-10 rounded-[2.5rem] flex flex-col justify-between min-h-[220px] floating-glass hover:bg-white/[0.06] transition-all" style={{ background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
              <span className="font-sans uppercase tracking-[0.2em] text-[9px] lg:text-[10px] text-neutral-500 font-extrabold">Practice Streak</span>
              <div>
                <div className="text-5xl lg:text-6xl font-black text-white tracking-tighter">05<span className="text-2xl lg:text-3xl text-neutral-500">d</span></div>
                <div className="text-[12px] text-neutral-500 mt-3 font-bold">Peak: 12 days</div>
              </div>
            </div>
          </div>

          {/* Thinking Score (Locked Pro) */}
          <div className="col-span-12 lg:col-span-4 glass-panel p-8 lg:p-10 rounded-2xl lg:rounded-[2.5rem] relative overflow-hidden group floating-glass hover:shadow-[0_8px_32px_rgba(255,255,255,0.08)] transition-all cursor-pointer" style={{ background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
            <div className="flex justify-between items-start mb-8 lg:mb-10">
              <h3 className="text-2xl font-black tracking-tight text-white italic">Thinking Score</h3>
              <span className="material-symbols-outlined text-white/40">lock_open</span>
            </div>
            <div className="space-y-8 blur-[6px] opacity-20 grayscale transition-all group-hover:blur-[8px]">
              <div>
                <div className="flex justify-between text-[11px] font-extrabold uppercase tracking-widest mb-3 text-neutral-400"><span>Logical Rigor</span><span>75%</span></div>
                <div className="h-1.5 w-full bg-white/5 rounded-full"><div className="h-full bg-white/20 w-3/4 rounded-full"></div></div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-extrabold uppercase tracking-widest mb-3 text-neutral-400"><span>Concept Depth</span><span>60%</span></div>
                <div className="h-1.5 w-full bg-white/5 rounded-full"><div className="h-full bg-white/20 w-3/5 rounded-full"></div></div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-extrabold uppercase tracking-widest mb-3 text-neutral-400"><span>Mental Speed</span><span>68%</span></div>
                <div className="h-1.5 w-full bg-white/5 rounded-full"><div className="h-full bg-white/20 w-[68%] rounded-full"></div></div>
              </div>
            </div>

            {/* Premium Overlay */}
            <div className="absolute inset-0 frost-overlay flex items-center justify-center flex-col p-8 text-center transition-all group-hover:bg-black/10" style={{ background: 'radial-gradient(circle at center, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0) 100%)', backdropFilter: 'blur(12px)' }}>
              <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/10 shadow-2xl">
                <span className="material-symbols-outlined text-3xl text-white">auto_awesome</span>
              </div>
              <div className="font-sans uppercase tracking-[0.3em] text-[10px] font-black text-white/60 mb-3">Locked Insight</div>
              <p className="text-[13px] text-neutral-400 font-medium mb-8 leading-relaxed px-4">Deep analysis of your cognitive patterns across all subjects.</p>
              <button className="bg-white text-black text-[11px] font-black tracking-[0.2em] px-8 lg:px-10 py-3 lg:py-4 rounded-xl hover:scale-110 hover:shadow-[0_12px_40px_rgba(255,255,255,0.2)] transition-all shadow-[0_10px_30px_rgba(255,255,255,0.15)] active:scale-95 uppercase">
                Upgrade to Pro
              </button>
            </div>
          </div>

          {/* Zones and Mastery */}
          <div className="col-span-12 lg:col-span-7 space-y-12">
            {/* Critical Optimization Zones */}
            <div>
              <h4 className="font-sans uppercase tracking-[0.2em] text-[10px] font-black text-neutral-500 mb-8 flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)]"></span> Critical Optimization Zones
              </h4>
              <div className="flex flex-wrap gap-5">
                <div className="topic-card flex-1 min-w-[200px] lg:min-w-[240px] p-6 lg:p-8 glass-panel bg-white/[0.05] rounded-xl lg:rounded-[2rem] border-white/[0.12] glow-error hover:border-red-500/30 hover:shadow-[0_8px_32px_rgba(239,68,68,0.1)] transition-all cursor-pointer" style={{ background: 'rgba(255, 255, 255, 0.06)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.12)', boxShadow: '0 0 40px -10px rgba(239, 68, 68, 0.15)' }} onMouseEnter={() => setHoveredZone('binary')} onMouseLeave={() => setHoveredZone(null)}>
                  <div className="text-lg lg:text-xl font-extrabold text-white mb-2">Binary Search</div>
                  <div className="text-[10px] lg:text-[11px] text-red-400/90 font-bold tracking-widest uppercase">Edge Case Failures</div>
                  <div className={`mt-6 flex items-center justify-between ${hoveredZone === 'binary' ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
                    <span className="text-[10px] font-bold text-neutral-500">4 Recent Errors</span>
                    <span className="material-symbols-outlined text-red-400 text-lg">arrow_forward</span>
                  </div>
                </div>

                <div className="topic-card flex-1 min-w-[200px] lg:min-w-[240px] p-6 lg:p-8 glass-panel bg-white/[0.05] rounded-xl lg:rounded-[2rem] border-white/[0.12] glow-error hover:border-red-500/30 hover:shadow-[0_8px_32px_rgba(239,68,68,0.1)] transition-all cursor-pointer" style={{ background: 'rgba(255, 255, 255, 0.06)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.12)', boxShadow: '0 0 40px -10px rgba(239, 68, 68, 0.15)' }} onMouseEnter={() => setHoveredZone('percentages')} onMouseLeave={() => setHoveredZone(null)}>
                  <div className="text-lg lg:text-xl font-extrabold text-white mb-2">Percentages</div>
                  <div className="text-[10px] lg:text-[11px] text-red-400/90 font-bold tracking-widest uppercase">Precision Errors</div>
                  <div className={`mt-6 flex items-center justify-between ${hoveredZone === 'percentages' ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
                    <span className="text-[10px] font-bold text-neutral-500">High Pressure Fail</span>
                    <span className="material-symbols-outlined text-red-400 text-lg">arrow_forward</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mastered Domains */}
            <div>
              <h4 className="font-sans uppercase tracking-[0.2em] text-[10px] font-black text-neutral-500 mb-8 flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)]"></span> Mastered Domains
              </h4>
              <div className="flex flex-wrap gap-5">
                <div className="topic-card flex-1 min-w-[240px] p-8 glass-panel bg-white/[0.05] rounded-[2rem] border-white/[0.12] glow-success hover:border-emerald-500/30" style={{ background: 'rgba(255, 255, 255, 0.06)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.12)', boxShadow: '0 0 40px -10px rgba(16, 185, 129, 0.15)' }}>
                  <div className="text-lg lg:text-xl font-extrabold text-white mb-2">Arrays</div>
                  <div className="text-[10px] lg:text-[11px] text-emerald-400 font-bold tracking-widest uppercase">100% Correct Indexing</div>
                </div>

                <div className="topic-card flex-1 min-w-[240px] p-8 glass-panel bg-white/[0.05] rounded-[2rem] border-white/[0.12] glow-success hover:border-emerald-500/30" style={{ background: 'rgba(255, 255, 255, 0.06)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.12)', boxShadow: '0 0 40px -10px rgba(16, 185, 129, 0.15)' }}>
                  <div className="text-lg lg:text-xl font-extrabold text-white mb-2">Basic Sorting</div>
                  <div className="text-[10px] lg:text-[11px] text-emerald-400 font-bold tracking-widest uppercase">Perfect O(n²) Execution</div>
                </div>
              </div>
            </div>
          </div>

          {/* Progress and Assessment */}
          <div className="col-span-12 lg:col-span-5 space-y-8">
            {/* Curriculum Progress */}
            <div className="glass-panel p-8 lg:p-10 rounded-2xl lg:rounded-[2.5rem] floating-glass border-white/10 relative overflow-hidden group hover:shadow-[0_8px_32px_rgba(255,255,255,0.08)] transition-all cursor-pointer" style={{ background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
              <h4 className="font-sans uppercase tracking-[0.2em] text-[9px] lg:text-[10px] font-black text-neutral-500 mb-8 lg:mb-12">Curriculum Progress</h4>
              <div className="space-y-8 lg:space-y-12">
                <div className="relative group cursor-pointer">
                  <div className="flex justify-between items-end mb-4 lg:mb-5">
                    <div>
                      <div className="text-base lg:text-[17px] font-extrabold text-white group-hover:text-primary transition-colors">Binary Search</div>
                      <div className="text-[11px] lg:text-[12px] text-neutral-500 mt-1 font-medium">Focus: Range Boundaries</div>
                    </div>
                    <span className="text-3xl lg:text-4xl font-black italic text-white/90">70<span className="text-lg lg:text-xl font-medium not-italic opacity-40">%</span></span>
                  </div>
                  <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-white rounded-full shadow-[0_0_20px_rgba(255,255,255,0.4)] transition-all duration-1000" style={{ width: '70%' }}></div>
                  </div>
                </div>

                <div className="relative group cursor-pointer">
                  <div className="flex justify-between items-end mb-4 lg:mb-5">
                    <div>
                      <div className="text-base lg:text-[17px] font-extrabold text-white group-hover:text-primary transition-colors">Merge Sort</div>
                      <div className="text-[11px] lg:text-[12px] text-neutral-500 mt-1 font-medium">Focus: Divide &amp; Conquer</div>
                    </div>
                    <span className="text-3xl lg:text-4xl font-black italic text-white/30">50<span className="text-lg lg:text-xl font-medium not-italic opacity-40">%</span></span>
                  </div>
                  <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-white/10 rounded-full transition-all duration-1000" style={{ width: '50%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Unit 4 Assessment */}
            <div className="glass-panel p-8 lg:p-10 rounded-2xl lg:rounded-[2.5rem] floating-glass border-white/10 relative overflow-hidden group hover:shadow-[0_8px_32px_rgba(255,255,255,0.08)] transition-all cursor-pointer" style={{ background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6 lg:mb-8">
                <span className="font-sans uppercase tracking-[0.2em] text-[9px] lg:text-[10px] font-black text-neutral-500">Unit 4 Assessment</span>
                <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10">
                  <span className="material-symbols-outlined text-[16px] text-white/50">lock</span>
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Locked</span>
                </div>
              </div>
              <p className="text-neutral-400 leading-relaxed text-base lg:text-[17px] font-medium">
                Complete <span className="text-white font-bold underline decoration-white/20 underline-offset-4">4 more problems</span> to unlock your mid-term assessment.
              </p>
              <div className="mt-10 flex items-center gap-2.5 text-red-400/80 text-[11px] font-black tracking-widest uppercase">
                <span className="material-symbols-outlined text-sm font-bold">priority_high</span>
                Practice Required
              </div>
            </div>
          </div>

          {/* Recommended Action Banner */}
          <div className="col-span-12 mt-6 lg:mt-4">
            <div className="relative overflow-hidden glass-panel p-10 lg:p-14 rounded-2xl lg:rounded-[3rem] group cursor-pointer hover:bg-white/[0.05] transition-all duration-500 floating-glass border-white/10 hover:shadow-[0_8px_32px_rgba(255,255,255,0.08)]" style={{ background: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              {/* Deep glow effect */}
              <div className="absolute -right-10 -top-10 w-[400px] h-[400px] bg-white/[0.04] rounded-full blur-[100px] pointer-events-none group-hover:scale-125 transition-transform duration-1000"></div>
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 lg:gap-12">
                <div className="max-w-full lg:max-w-4xl">
                  <span className="font-sans uppercase tracking-[0.3em] text-[9px] lg:text-[10px] font-black text-white/40 mb-6 lg:mb-8 block">Engine Recommended Action</span>
                  <h2 className="text-2xl lg:text-4xl xl:text-[3.25rem] font-black tracking-tight text-white leading-tight lg:leading-[1.05]">
                    Master <span className="bg-gradient-to-r from-white via-white/70 to-white/90 bg-clip-text text-transparent">Binary Search (Medium)</span> to fix your edge-case logic patterns.
                  </h2>
                </div>
                <button className="text-black px-10 lg:px-14 py-5 lg:py-7 rounded-xl lg:rounded-[1.5rem] font-black uppercase text-[11px] lg:text-[12px] tracking-[0.2em] whitespace-nowrap shadow-[0_20px_50px_rgba(255,255,255,0.1)] hover:scale-110 hover:shadow-[0_30px_60px_rgba(255,255,255,0.15)] active:scale-95 transition-all" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #d4d4d4 100%)' }}>
                  START SESSION
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Padding */}
        <div className="h-20 lg:h-32"></div>
        </div>
      </main>
    </div>
  );
}

