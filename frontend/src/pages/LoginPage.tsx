import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, type UserRole } from '../context/AuthContext';

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const nextRole = await signIn(email, password);
      if (nextRole === 'instructor') {
        navigate('/instructor');
      } else {
        navigate('/student');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    // TODO: Implement Google OAuth
    console.log('Google sign-in not yet implemented');
  };

  const handleAppleSignIn = () => {
    // TODO: Implement Apple OAuth
    console.log('Apple sign-in not yet implemented');
  };

  return (
    <div className="relative w-screen h-screen bg-background text-on-surface overflow-hidden flex flex-col">
      {/* Ambient Background Elements with Animation */}
      <div className="absolute -top-96 -left-96 w-[800px] h-[800px] rounded-full bg-gradient-to-br from-white/3 via-white/1 to-transparent pointer-events-none z-0 animate-float animate-pulse-glow"></div>
      <div className="absolute -bottom-96 -right-96 w-[800px] h-[800px] rounded-full bg-gradient-to-tl from-white/3 via-white/1 to-transparent pointer-events-none z-0 animate-float-reverse animate-pulse-glow" style={{ animationDelay: '0.5s' }}></div>

      {/* Main Content Canvas */}
      <main className="relative z-10 flex-1 w-full flex items-center justify-center px-4 sm:px-6 py-6 overflow-hidden">
        {/* Glass Card with entrance animation */}
        <div className="w-full max-w-[420px] rounded-2xl p-7 sm:p-8 flex flex-col items-center border border-outline-variant/10 animate-fade-in-up"
          style={{
            background: 'rgba(31, 31, 31, 0.5)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          }}>
          
          {/* Logo / Brand Anchor with bounce animation */}
          <div className="mb-6 w-11 h-11 bg-gradient-to-br from-white to-primary-container flex items-center justify-center rounded-lg shadow-xl animate-bounce-in" style={{ animationDelay: '0.2s' }}>
            <span className="material-symbols-outlined text-black text-2xl">psychology</span>
          </div>

          {/* Welcome Header with staggered animations */}
          <div className="text-center mb-8 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">Welcome back</h1>
            <p className="text-on-surface-variant text-sm sm:text-base font-light">Sign in to continue learning</p>
          </div>

          {/* Login Form with staggered animation */}
          <form onSubmit={handleSubmit} className="w-full space-y-5 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            
            {/* Role Selection with hover effect */}
            <div className="space-y-2 mb-5 group">
              <label className="text-[9px] uppercase tracking-[0.08em] font-semibold text-on-surface-variant/70 ml-0.5">Role</label>
              <div className="grid grid-cols-2 gap-1 p-1.5 bg-surface-container-low/40 rounded-xl border border-outline-variant/10 transition-all duration-300 group-hover:bg-surface-container-low/60 group-hover:border-outline-variant/30">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                    role === 'student'
                      ? 'bg-white text-black shadow-lg ring-2 ring-white/50'
                      : 'text-on-surface-variant/80 hover:text-white hover:bg-surface-container-high/30'
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setRole('instructor')}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                    role === 'instructor'
                      ? 'bg-white text-black shadow-lg ring-2 ring-white/50'
                      : 'text-on-surface-variant/80 hover:text-white hover:bg-surface-container-high/30'
                  }`}
                >
                  Teacher
                </button>
              </div>
            </div>

            {/* Email Field with interaction animation */}
            <div className="space-y-1.5">
              <label className="text-[9px] uppercase tracking-[0.08em] font-semibold text-on-surface-variant/70 ml-0.5">Email</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant/60 text-lg pointer-events-none group-focus-within:text-white transition-colors duration-300">alternate_email</span>
                <input
                  type="email"
                  className="w-full h-12 pl-11 pr-3 bg-surface-container-low/60 border border-outline-variant/20 focus:border-white focus:bg-surface-container-low/80 focus:ring-2 focus:ring-white/20 text-white text-sm placeholder-on-surface-variant/30 transition-all rounded-lg outline-none"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Password Field with interaction animation */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center px-0.5">
                <label className="text-[9px] uppercase tracking-[0.08em] font-semibold text-on-surface-variant/70">Password</label>
                <a href="#" className="text-[9px] uppercase tracking-[0.08em] font-medium text-primary-container/80 hover:text-primary-container transition-all duration-300 hover:scale-105">Forgot?</a>
              </div>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant/60 text-lg pointer-events-none group-focus-within:text-white transition-colors duration-300">lock</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="w-full h-12 pl-11 pr-11 bg-surface-container-low/60 border border-outline-variant/20 focus:border-white focus:bg-surface-container-low/80 focus:ring-2 focus:ring-white/20 text-white text-sm placeholder-on-surface-variant/30 transition-all rounded-lg outline-none"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant/60 hover:text-white transition-all duration-300 p-1 hover:scale-110 active:scale-95"
                >
                  <span className="material-symbols-outlined text-lg">
                    {showPassword ? 'visibility' : 'visibility_off'}
                  </span>
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 rounded-lg bg-error-container/20 border border-error/30">
                <p className="text-xs text-error font-medium">{error}</p>
              </div>
            )}

            {/* Sign In Button with enhanced animation */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-3 bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold text-sm uppercase tracking-wide rounded-lg hover:shadow-xl hover:shadow-white/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 transform flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 group"
            >
              {loading ? 'Signing In...' : 'Sign In'}
              {!loading && <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform duration-300">arrow_forward</span>}
            </button>
          </form>

          {/* Social Login Divider with fade in */}
          <div className="w-full flex items-center gap-3 my-5 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
            <div className="h-px flex-1 bg-gradient-to-r from-outline-variant/0 via-outline-variant/20 to-outline-variant/0"></div>
            <span className="text-[8px] uppercase tracking-[0.1em] text-on-surface-variant/50 font-medium">Or continue with</span>
            <div className="h-px flex-1 bg-gradient-to-l from-outline-variant/0 via-outline-variant/20 to-outline-variant/0"></div>
          </div>

          {/* Social Buttons with staggered animations */}
          <div className="w-full grid grid-cols-2 gap-3 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="h-11 bg-surface-container-high/30 hover:bg-surface-container-high/70 transition-all duration-300 rounded-lg flex items-center justify-center gap-1.5 border border-outline-variant/20 hover:border-outline-variant/60 hover:shadow-lg hover:shadow-white/10 transform hover:scale-105 active:scale-95 group"
            >
              <svg className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="12" r="10" fill="none" stroke="white" strokeWidth="2"/>
                <text x="12" y="14" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">G</text>
              </svg>
              <span className="text-xs font-semibold text-white hidden sm:inline">Google</span>
            </button>
            <button
              type="button"
              onClick={handleAppleSignIn}
              className="h-11 bg-surface-container-high/30 hover:bg-surface-container-high/70 transition-all duration-300 rounded-lg flex items-center justify-center gap-1.5 border border-outline-variant/20 hover:border-outline-variant/60 hover:shadow-lg hover:shadow-white/10 transform hover:scale-105 active:scale-95 group"
            >
              <span className="material-symbols-outlined text-white text-lg group-hover:rotate-12 transition-transform duration-300" style={{ fontVariationSettings: "'FILL' 1" }}>ios</span>
              <span className="text-xs font-semibold text-white hidden sm:inline">Apple</span>
            </button>
          </div>

          {/* Footer Link with fade in */}
          <div className="mt-6 text-center animate-fade-in-up" style={{ animationDelay: '0.7s' }}>
            <p className="text-on-surface-variant text-xs sm:text-sm">
              Don't have an account?
              <Link to="/register" className="text-white font-bold hover:text-primary-container transition-all duration-300 ml-1 hover:underline hover:underline-offset-2">Sign up</Link>
            </p>
          </div>
        </div>
      </main>

      {/* Bottom Trust Badge */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-4 px-5 py-2 rounded-full border border-outline-variant/10 z-40 hidden sm:flex"
        style={{
          background: 'rgba(57, 57, 57, 0.15)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}>
        <span className="text-[8px] uppercase tracking-wider text-on-surface-variant/50 font-medium">Privacy First</span>
        <div className="w-px h-2.5 bg-outline-variant/20"></div>
        <span className="text-[8px] uppercase tracking-wider text-on-surface-variant/50 font-medium">SOC2 Certified</span>
      </div>
    </div>
  );
}
