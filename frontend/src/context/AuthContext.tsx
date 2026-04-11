import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';

export type UserRole = 'student' | 'instructor';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  role: UserRole | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<UserRole | null>;
  signUp: (email: string, password: string, role: UserRole) => Promise<void>;
  signInWithGoogle: (redirectTo?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function ensureProfile(user: User, role: UserRole | null) {
  if (!role) return;
  await supabase.from('profiles').upsert({
    id: user.id,
    email: user.email,
    role,
  });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user || null);
      const metaRole = (data.session?.user.user_metadata?.role as UserRole | undefined) || null;
      setRole(metaRole);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user || null);
      const metaRole = (newSession?.user.user_metadata?.role as UserRole | undefined) || null;
      setRole(metaRole);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      role,
      loading,
      signIn: async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const nextRole = (data.user?.user_metadata?.role as UserRole | undefined) || null;
        setRole(nextRole);
        return nextRole;
      },
      signUp: async (email, password, nextRole) => {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { role: nextRole } },
        });
        if (error) throw error;
        if (data.user) {
          await ensureProfile(data.user, nextRole);
          setRole(nextRole);
        }
      },
      signInWithGoogle: async (redirectTo) => {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: redirectTo ?? `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
      },
      signOut: async () => {
        await supabase.auth.signOut();
      },
    }),
    [session, user, role, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
