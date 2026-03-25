import { supabase } from '../lib/supabase';

export interface User {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
  emailVerified: boolean;
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: User;
}

function mapUser(raw: { id: string; email?: string | null; user_metadata?: Record<string, unknown>; email_confirmed_at?: string | null; created_at?: string }): User {
  return {
    id: raw.id,
    email: raw.email ?? '',
    displayName: (raw.user_metadata?.['display_name'] as string | undefined) ?? raw.email ?? '',
    createdAt: raw.created_at ?? new Date().toISOString(),
    emailVerified: !!raw.email_confirmed_at,
  };
}

function mapSession(rawSession: { access_token: string; refresh_token: string; expires_at?: number | null }, rawUser: { id: string; email?: string | null; user_metadata?: Record<string, unknown>; email_confirmed_at?: string | null; created_at?: string }): Session {
  return {
    accessToken: rawSession.access_token,
    refreshToken: rawSession.refresh_token,
    expiresAt: rawSession.expires_at ?? 0,
    user: mapUser(rawUser),
  };
}

export async function register(email: string, password: string, displayName: string): Promise<User> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });

  if (error) throw error;
  if (!data.user) throw new Error('Erreur lors de la création du compte.');

  return mapUser(data.user as Parameters<typeof mapUser>[0]);
}

export async function login(email: string, password: string): Promise<Session> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) throw error;
  if (!data.session || !data.user) throw new Error('Erreur lors de la connexion.');

  return mapSession(data.session, data.user as Parameters<typeof mapUser>[0]);
}

export async function loginMagicLink(email: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false },
  });

  if (error) throw error;
}

export async function logout(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;
  if (!data.session) return null;

  return mapSession(data.session, data.session.user as Parameters<typeof mapUser>[0]);
}
