import { createClient, SupabaseClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Database = any;

let _client: SupabaseClient<Database> | null = null;

function resolveSupabaseUrl(url: string): string {
  // On native in dev, 127.0.0.1 points to the device itself, not the host.
  // Use the Expo dev server host to reach the local Supabase instance.
  if (__DEV__ && Platform.OS !== 'web' && url.includes('127.0.0.1')) {
    const hostUri = Constants.expoConfig?.hostUri; // e.g. "192.168.x.x:8081"
    if (hostUri) {
      const host = hostUri.split(':')[0];
      return url.replace('127.0.0.1', host);
    }
  }
  return url;
}

function getSupabaseClient(): SupabaseClient<Database> {
  if (_client) return _client;

  const rawUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const url = rawUrl ? resolveSupabaseUrl(rawUrl) : rawUrl;
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || url.trim() === '') {
    throw new Error(
      'Variables Supabase manquantes : EXPO_PUBLIC_SUPABASE_URL ou EXPO_PUBLIC_SUPABASE_ANON_KEY non défini'
    );
  }
  if (!anonKey || anonKey.trim() === '') {
    throw new Error(
      'Variables Supabase manquantes : EXPO_PUBLIC_SUPABASE_URL ou EXPO_PUBLIC_SUPABASE_ANON_KEY non défini'
    );
  }

  _client = createClient<Database>(url, anonKey);
  return _client;
}

export const supabase: SupabaseClient<Database> = new Proxy({} as SupabaseClient<Database>, {
  get(_target, prop) {
    return (getSupabaseClient() as unknown as Record<string | symbol, unknown>)[prop];
  },
});
