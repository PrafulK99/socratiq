import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, type UserRole } from '../context/AuthContext';
import VantaBackground from '../components/VantaBackground';

export function RegisterPage() {
  const { signUp, session, role: userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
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

  const handleGoogleSignUp = () => {
    // TODO: Implement Google OAuth
    console.log('Google sign-up not yet implemented');
  };

  const handleAppleSignUp = () => {
    // TODO: Implement Apple OAuth
    console.log('Apple sign-up not yet implemented');
  };

  return (
    <div className="w-screen h-screen bg-black text-white flex flex-col" style={{ position: 'relative' }}>
      {/* Vanta Background Animation */}
      <VantaBackground />

      {/* Header with Platform Name */}
      <header className="relative z-20 w-full px-4 sm:px-6 py-2 border-b border-white/5">
        <div className="max-w-7xl mx-auto">
          <Link to="/" className="inline-block hover:opacity-80 transition-opacity">
            <h1 className="text-lg sm:text-xl font-black tracking-tighter text-white cursor-pointer">SocraticAI</h1>
          </Link>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="relative z-10 flex-1 w-full flex items-center justify-center px-4 sm:px-6 py-3 overflow-y-auto">
        {/* Modern Card Design */}
        <div className="w-full max-w-[440px] overflow-hidden rounded-3xl animate-fade-in-up"
          style={{
            background: '#1a1a1a',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
          }}>
          
          {/* Top Accent Bar */}
          <div className="h-1.5 bg-gradient-to-r from-white via-white to-white/70"></div>
          
          {/* Card Content */}
          <div className="p-4 sm:p-5 flex flex-col">
            
            {/* Logo with modern styling */}
            <div className="mb-3 inline-flex animate-bounce-in" style={{ animationDelay: '0.2s' }}>
              <div className="w-10 h-10 bg-white/10 backdrop-blur-sm flex items-center justify-center rounded-xl border border-white/20">
                <span className="material-symbols-outlined text-white text-lg">psychology</span>
              </div>
            </div>

            {/* Header Section */}
            <div className="mb-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-1">Create account</h1>
              <p className="text-white/60 text-xs sm:text-sm font-normal">Join our community and learn</p>
            </div>

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-3 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            
              {/* Role Selection */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">Role</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`py-2 px-3 rounded-lg font-semibold text-xs transition-all duration-300 transform ${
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
                    className={`py-2 px-3 rounded-lg font-semibold text-xs transition-all duration-300 transform ${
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
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/50">Email</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-white transition-colors text-sm">mail</span>
                  <input
                    type="email"
                    className="w-full py-2 pl-9 pr-3 bg-white/5 border border-white/10 focus:border-white focus:bg-white/10 focus:ring-2 focus:ring-white/20 text-white text-xs placeholder-white/40 transition-all rounded-lg outline-none"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/50">Password</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-white transition-colors text-sm">lock</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="w-full py-2 pl-9 pr-9 bg-white/5 border border-white/10 focus:border-white focus:bg-white/10 focus:ring-2 focus:ring-white/20 text-white text-xs placeholder-white/40 transition-all rounded-lg outline-none"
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
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/50">Confirm Password</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-white transition-colors text-sm">lock_check</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="w-full py-2 pl-9 pr-3 bg-white/5 border border-white/10 focus:border-white focus:bg-white/10 focus:ring-2 focus:ring-white/20 text-white text-xs placeholder-white/40 transition-all rounded-lg outline-none"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                  <p className="text-xs text-red-400 font-medium">{error}</p>
                </div>
              )}

              {/* Create Account Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 mt-1 bg-white text-black font-bold text-xs uppercase tracking-wide rounded-lg hover:shadow-xl hover:shadow-white/30 hover:bg-white/95 active:scale-[0.98] transition-all duration-300 transform disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            {/* Social Login Divider */}
            <div className="w-full flex items-center gap-2 my-3">
              <div className="h-px flex-1 bg-gradient-to-r from-white/0 via-white/20 to-white/0"></div>
              <span className="text-[8px] uppercase tracking-widest text-white/40 font-semibold">Or continue</span>
              <div className="h-px flex-1 bg-gradient-to-l from-white/0 via-white/20 to-white/0"></div>
            </div>

            {/* Social Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleGoogleSignUp}
                className="py-2 bg-white/10 border border-white/10 hover:bg-white/15 hover:border-white/20 text-white rounded-lg flex items-center justify-center gap-1.5 transition-all duration-300 group"
              >
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2"/>
                  <text x="12" y="14" textAnchor="middle" fill="currentColor" fontSize="8" fontWeight="bold">G</text>
                </svg>
                <span className="text-[10px] font-semibold hidden sm:inline">Google</span>
              </button>
              <button
                type="button"
                onClick={handleAppleSignUp}
                className="py-2 bg-white/10 border border-white/10 hover:bg-white/15 hover:border-white/20 text-white rounded-lg flex items-center justify-center gap-1.5 transition-all duration-300 group"
              >
                <span className="material-symbols-outlined text-sm">apple</span>
                <span className="text-[10px] font-semibold hidden sm:inline">Apple</span>
              </button>
            </div>

            {/* Footer Link */}
            <div className="mt-3 pt-3 border-t border-white/10 text-center">
              <p className="text-white/70 text-xs">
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

