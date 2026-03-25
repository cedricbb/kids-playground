import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { getSession, User, Session } from '../services/auth.service';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSession()
      .then((s) => {
        setSession(s);
        setUser(s?.user ?? null);
      })
      .catch(() => {
        setSession(null);
        setUser(null);
      })
      .finally(() => setLoading(false));

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, rawSession) => {
      if (!rawSession) {
        setSession(null);
        setUser(null);
        return;
      }

      const mappedSession: Session = {
        accessToken: rawSession.access_token,
        refreshToken: rawSession.refresh_token,
        expiresAt: rawSession.expires_at ?? 0,
        user: {
          id: rawSession.user.id,
          email: rawSession.user.email ?? '',
          displayName: (rawSession.user.user_metadata?.['display_name'] as string | undefined) ?? rawSession.user.email ?? '',
          createdAt: rawSession.user.created_at ?? new Date().toISOString(),
          emailVerified: !!rawSession.user.email_confirmed_at,
        },
      };

      setSession(mappedSession);
      setUser(mappedSession.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) {
    throw new Error('useAuth() doit être utilisé dans un AuthProvider');
  }
  return ctx;
}
