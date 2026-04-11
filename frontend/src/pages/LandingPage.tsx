import { Link } from 'react-router-dom';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-100 text-slate-900">
      <header className="flex items-center justify-between px-10 py-6">
        <div className="text-2xl font-bold tracking-tight">Socratiq</div>
        <div className="flex gap-4">
          <Link className="text-sm font-semibold" to="/login">Login</Link>
          <Link className="text-sm font-semibold bg-black text-white px-4 py-2 rounded-lg" to="/register">
            Get Started
          </Link>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-10 py-16 grid gap-10 lg:grid-cols-2 items-center">
        <div className="space-y-6">
          <h1 className="text-4xl lg:text-5xl font-black leading-tight">AI coaching that teaches you to think.</h1>
          <p className="text-lg text-slate-600">
            Socratiq blends Socratic tutoring, adaptive practice, and analytics for DSA and aptitude mastery.
          </p>
          <div className="flex gap-4">
            <Link className="bg-black text-white px-6 py-3 rounded-xl font-semibold" to="/register">
              Start Learning
            </Link>
            <Link className="border border-slate-300 px-6 py-3 rounded-xl font-semibold" to="/login">
              I have an account
            </Link>
          </div>
        </div>
        <div className="bg-white rounded-3xl shadow-xl p-8 space-y-4">
          <h3 className="font-semibold">What you get</h3>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>• Adaptive AI tutoring with step-by-step hints</li>
            <li>• Progress tracking and weakness detection</li>
            <li>• Instructor analytics for cohorts</li>
            <li>• Multimodal resources per topic</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
