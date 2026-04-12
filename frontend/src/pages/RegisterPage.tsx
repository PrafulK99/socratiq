import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, type UserRole } from '../context/AuthContext';
import VantaBackground from '../components/VantaBackground';
import { GoogleAuthButton } from '../components/GoogleAuthButton';

export function RegisterPage() {
  const { signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await signUp(email, password, role);
      if (role === 'instructor') {
        navigate('/instructor', { replace: true });
      } else {
        navigate('/student', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      setGoogleLoading(true);
      await signInWithGoogle(`${window.location.origin}/auth/callback`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-up failed');
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col" style={{ position: 'relative' }}>
      {/* Vanta Background Animation */}
      <VantaBackground />

      {/* Header with Platform Name */}
      <header className="relative z-20 w-full px-4 sm:px-6 py-1.5 border-b border-white/5 flex-shrink-0">
        <div className="max-w-7xl mx-auto">
          <Link to="/" className="inline-block hover:opacity-80 transition-opacity">
            <h1 className="text-lg sm:text-xl font-black tracking-tighter text-white cursor-pointer">SocratiqAI</h1>
          </Link>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="relative z-10 flex-1 w-full flex items-center justify-center px-4 sm:px-6 py-2 sm:py-4 overflow-hidden">
        {/* Modern Card Design */}
        <div className="w-full max-w-[420px] rounded-3xl animate-fade-in-up overflow-y-auto" style={{
            background: '#1a1a1a',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            maxHeight: '100%',
          }}>
          
          {/* Top Accent Bar */}
          <div className="h-1.5 bg-gradient-to-r from-white via-white to-white/70"></div>
          
          {/* Card Content */}
          <div className="p-4 sm:p-5 flex flex-col space-y-2">
            
            {/* Logo with modern styling */}
            <div className="inline-flex animate-bounce-in" style={{ animationDelay: '0.2s' }}>
              <div className="w-10 h-10 bg-white/10 backdrop-blur-sm flex items-center justify-center rounded-xl border border-white/20">
                <span className="material-symbols-outlined text-white text-lg">psychology</span>
              </div>
            </div>

            {/* Header Section */}
            <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white mb-0.5">Create account</h1>
              <p className="text-white/60 text-[11px] sm:text-xs font-normal">Join our community and learn</p>
            </div>

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-2 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            
              {/* Role Selection */}
              <div className="space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-widest text-white/50">Role</span>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`py-1 px-3 rounded-lg font-semibold text-[11px] transition-all duration-300 transform ${
                      role === 'student'
                        ? 'bg-white text-black shadow-lg shadow-white/30'
                        : 'bg-white/10 text-white/70 border border-white/10 hover:bg-white/15 hover:text-white hover:border-white/20'
                    }`}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('instructor')}
                    className={`py-1 px-3 rounded-lg font-semibold text-[11px] transition-all duration-300 transform ${
                      role === 'instructor'
                        ? 'bg-white text-black shadow-lg shadow-white/30'
                        : 'bg-white/10 text-white/70 border border-white/10 hover:bg-white/15 hover:text-white hover:border-white/20'
                    }`}
                  >
                    Teacher
                  </button>
                </div>
              </div>

              {/* Email Field */}
              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase tracking-widest text-white/50">Email</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-white transition-colors text-sm">mail</span>
                  <input
                    type="email"
                    className="w-full py-1 pl-9 pr-3 bg-white/5 border border-white/10 focus:border-white focus:bg-white/10 focus:ring-2 focus:ring-white/20 text-white text-[11px] placeholder-white/40 transition-all rounded-lg outline-none"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase tracking-widest text-white/50">Password</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-white transition-colors text-sm">lock</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="w-full py-1 pl-9 pr-9 bg-white/5 border border-white/10 focus:border-white focus:bg-white/10 focus:ring-2 focus:ring-white/20 text-white text-[11px] placeholder-white/40 transition-all rounded-lg outline-none"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">
                      {showPassword ? 'visibility' : 'visibility_off'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Confirm Password Field */}
              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase tracking-widest text-white/50">Confirm Password</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-white transition-colors text-sm">lock_check</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="w-full py-1 pl-9 pr-3 bg-white/5 border border-white/10 focus:border-white focus:bg-white/10 focus:ring-2 focus:ring-white/20 text-white text-[11px] placeholder-white/40 transition-all rounded-lg outline-none"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/30">
                  <p className="text-[10px] text-red-400 font-medium">{error}</p>
                </div>
              )}

              {/* Create Account Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-1 bg-white text-black font-bold text-[11px] uppercase tracking-wide rounded-lg hover:shadow-xl hover:shadow-white/30 hover:bg-white/95 active:scale-[0.98] transition-all duration-300 transform disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            {/* Social Login Divider */}
            <div className="w-full flex items-center gap-2">
              <div className="h-px flex-1 bg-gradient-to-r from-white/0 via-white/20 to-white/0"></div>
              <span className="text-[8px] uppercase tracking-widest text-white/40 font-semibold">Or continue</span>
              <div className="h-px flex-1 bg-gradient-to-l from-white/0 via-white/20 to-white/0"></div>
            </div>

            {/* Social Buttons */}
            <GoogleAuthButton onClick={handleGoogleSignUp} loading={googleLoading} text="Continue with Google" />

            {/* Footer Link */}
            <div className="border-t border-white/10 text-center pt-2">
              <p className="text-white/70 text-[11px]">
                Already have an account?
                <Link to="/login" className="text-white font-bold ml-1 hover:text-white/90 transition-colors">Sign in</Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

