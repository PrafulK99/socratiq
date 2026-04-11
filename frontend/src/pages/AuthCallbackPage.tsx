import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { syncGoogleUser } from '../services/authApi';

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const completeOAuthFlow = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get('code');

        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) {
            throw exchangeError;
          }
        }

        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) {
          throw sessionError;
        }

        const session = data.session;
        const authUser = session?.user;

        if (!session || !authUser?.id || !authUser.email) {
          throw new Error('Google authentication failed. Please try again.');
        }

        const metadata = authUser.user_metadata || {};
        const name =
          (metadata.full_name as string | undefined) ||
          (metadata.name as string | undefined) ||
          authUser.email.split('@')[0] ||
          'Learner';
        const avatarUrl = (metadata.avatar_url as string | undefined) || (metadata.picture as string | undefined);

        await syncGoogleUser({
          id: authUser.id,
          email: authUser.email,
          name,
          avatar_url: avatarUrl,
        });

        localStorage.setItem('socratiq-show-welcome', '1');
        navigate('/dashboard', { replace: true });
      } catch (err) {
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : 'Unable to complete sign in.');
      }
    };

    completeOAuthFlow();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <h1 className="text-xl font-bold mb-2">Authentication failed</h1>
          <p className="text-sm text-red-200 mb-5">{error}</p>
          <button
            type="button"
            onClick={() => navigate('/login', { replace: true })}
            className="w-full py-2 rounded-lg bg-white text-black font-semibold"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        <p className="text-sm text-white/80">Finalizing your Google sign-in...</p>
      </div>
    </div>
  );
}
