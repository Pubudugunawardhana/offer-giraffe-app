// Phones: a localStorage backed by SQLite (the setup in Expo's Supabase guide).
import 'expo-sqlite/localStorage/install';

export const storage: Storage = globalThis.localStorage;
