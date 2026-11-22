import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { storage } from './storage';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
// The publishable (anon) key only: row level security protects the data.
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

export const SITE_URL = (process.env.EXPO_PUBLIC_SITE_URL ?? 'https://offergiraffe.vercel.app').replace(/\/$/, '');
export const isConfigured = Boolean(url && key);

export const supabase = createClient(url || 'https://missing.supabase.co', key || 'missing', {
  auth: {
    storage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Refresh the session only while the app is open.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
