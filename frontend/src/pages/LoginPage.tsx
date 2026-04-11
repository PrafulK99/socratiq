import React, { useState } from 'react';
import type { PageType } from '../types';

interface LoginPageProps {
  onNavigate?: (page: PageType) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate?.('dashboard');
  };

  const handleCardMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.boxShadow = '0 35px 60px -12px rgba(99, 102, 241, 0.35), 0 0 60px rgba(99, 102, 241, 0.25)';
  };

  const handleCardMouseLeave = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.boxShadow = '0 25px 50px -12px rgba(99, 102, 241, 0.25), 0 0 40px rgba(99, 102, 241, 0.15)';
  };

  const handleButtonMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.boxShadow = '0 25px 50px -12px rgba(99, 102, 241, 0.4)';
  };

  const handleButtonMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(99, 102, 241, 0.3)';
  };

  const handleImageMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.boxShadow = '0 30px 60px rgba(99, 102, 241, 0.35)';
  };

  const handleImageMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.boxShadow = '0 20px 40px rgba(99, 102, 241, 0.2)';
  };

  return (
    <div className="bg-[#F8F9FC] text-slate-900 min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      {/* Subtle soft glow background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-50/50 rounded-full blur-[120px] -z-10"></div>

      {/* Main Login Container */}
      <main className="w-full max-w-[440px] z-10">
        {/* Brand Header */}
        <div className="mb-10 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-white shadow-sm rounded-xl mb-6">
            <span className="text-2xl">📚</span>
          </div>
          <h1 className="font-['Manrope'] text-3xl font-bold tracking-tight text-gray-900 mb-2">
            Socratiq
          </h1>
          <p className="text-gray-500 font-medium">Welcome back to your studio</p>
        </div>

        {/* Login Card */}
        <section 
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 relative transition-all duration-300 hover:shadow-md" 
          onMouseEnter={handleCardMouseEnter}
          onMouseLeave={handleCardMouseLeave}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Input Group: Email */}
            <div className="space-y-2">
              <label
                className="block text-xs font-bold uppercase tracking-wider text-gray-500 px-1"
                htmlFor="email"
              >
                Email Address
              </label>
              <input
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3.5 px-4 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all duration-200 hover:bg-gray-100 hover:border-gray-300"
                id="email"
                name="email"
                placeholder="name@company.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Input Group: Password */}
            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label
                  className="block text-xs font-bold uppercase tracking-wider text-gray-500"
                  htmlFor="password"
                >
                  Password
                </label>
                <a
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline transition-colors"
                  href="#"
                >
                  Forgot password?
                </a>
              </div>
              <input
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3.5 px-4 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all duration-200 hover:bg-gray-100 hover:border-gray-300"
                id="password"
                name="password"
                placeholder="••••••••"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Sign In Action */}
            <div className="pt-2">
              <button
                className="w-full bg-black hover:bg-gray-800 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 shadow-sm active:scale-[0.98] transform hover:scale-[1.01] hover:shadow-md"
                type="submit"
                onMouseEnter={handleButtonMouseEnter}
                onMouseLeave={handleButtonMouseLeave}
              >
                Sign In
              </button>
            </div>
          </form>

          {/* Footer Links */}
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-gray-500 text-sm">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => setIsSignup(!isSignup)}
                className="text-indigo-600 font-bold hover:underline transition-colors"
              >
                Sign Up
              </button>
            </p>
          </div>
        </section>

        {/* Social Proof Footer */}
        <div className="mt-10 flex items-center justify-center space-x-6 opacity-40">
          <div className="flex items-center space-x-2">
            <span className="text-base">🔐</span>
            <span className="text-[10px] font-bold uppercase tracking-widest">Secure</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-base">✨</span>
            <span className="text-[10px] font-bold uppercase tracking-widest">AI Powered</span>
          </div>
        </div>
      </main>

      {/* Decorative Images */}
      <div 
        className="hidden lg:block absolute bottom-10 right-10 w-40 h-40 rounded-2xl overflow-hidden shadow-xl rotate-3 bg-white p-1 transition-all duration-500 hover:rotate-6 hover:scale-110 cursor-pointer" 
        onMouseEnter={handleImageMouseEnter}
        onMouseLeave={handleImageMouseLeave}
      >
        <img
          alt="Productivity aesthetic"
          className="w-full h-full object-cover rounded-xl"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1yPhwJIL91b2FZ-5qHOgUFNIILA4v8P068qLQHf9SsKOfV6pGe95zB-8DzI_KlV27H7h8RTUb-7GHHKUMZGc7P_lWtEL77Natf5fK-1y5WzGeCJS8_3yX2Vrh818ugmxhjLJ5idtP2RPZXibqlz3b7XkNYRUxJjn1Rwh9x00SMnNDU3L2tiVFI52rW96SZVps7GAeNiKJrGcag6eoxk9-u2-TIKo38TAjMB_cSq5duj2B4OGwfZ95-99BZrsJJUZIy73WeESYOQ"
        />
      </div>
      <div 
        className="hidden lg:block absolute top-10 left-10 w-24 h-24 rounded-full overflow-hidden shadow-lg -rotate-6 bg-white p-1 transition-all duration-500 hover:-rotate-3 hover:scale-110 cursor-pointer" 
        onMouseEnter={handleImageMouseEnter}
        onMouseLeave={handleImageMouseLeave}
      >
        <img
          alt="Intellectual study"
          className="w-full h-full object-cover rounded-full"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuC13B-XHRXkuLjinhu7aExhhJgVl3eBoArZWGGOSNxML7XoytkRum3UXQnWYHPdpR9RiNjg12St79XYvVh8n1Uprxr1of-SErH2tTSO-gYZsx9WmSU6MRkyRm4m52FCQpp8m75viFZbY59_CqFM49CeofKyk05QiPUFHvVMnLMr6wzm2_uJ_gDd-bQvtnOZ4m5y7ku9CqjrtZk1kzKjvEmQLen29G03VGyZyV6UP1jzLbUY4i6gh_EktCa4OgIEZY4NvhpNdxHYqw"
        />
      </div>
    </div>
  );
};
