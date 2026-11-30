import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import type { Offer, SourceStatus } from '@/shared/types';
import { isConfigured, supabase } from './supabase';

/** Same text as NOT_CONFIGURED in components/ui (kept here to avoid an import cycle). */
const NOT_CONFIGURED = 'This build has no server settings (EXPO_PUBLIC_SUPABASE_URL / KEY).';
/** Reload when the app comes back after this long: the scraper updates every hour. */
const STALE_MS = 30 * 60 * 1000;

type Feed = {
  offers: Offer[];
  sources: SourceStatus[];
  loading: boolean;
  error: string | null;
  refreshing: boolean;
  refresh: () => Promise<void>;
  byId: (id: string) => Offer | undefined;
};

const FeedContext = createContext<Feed | null>(null);

const num = (v: unknown) => (v == null ? null : Number(v));

/** Same query as the website's getFeedData: all live offers (in pages of 1000) + source health. */
async function fetchFeed(): Promise<{ offers: Offer[]; sources: SourceStatus[] }> {
  if (!isConfigured) throw new Error(NOT_CONFIGURED);
  const PAGE = 1000;
  const page = (n: number) => supabase.from('live_offers').select('*').order('id').range(n * PAGE, n * PAGE + PAGE - 1);
  const [first, sources] = await Promise.all([
    page(0),
    supabase.from('sources').select('slug, name, kind, url, last_success_at, last_error').order('slug'),
  ]);
  if (first.error) throw new Error(first.error.message);
  if (sources.error) throw new Error(sources.error.message);
  const rows = [...(first.data ?? [])];
  for (let n = 1; rows.length === n * PAGE && n < 6; n++) {
    const next = await page(n);
    if (next.error) throw new Error(next.error.message);
    rows.push(...(next.data ?? []));
  }
  const offers = rows.map((o) => ({ ...o, original_price: num(o.original_price), offer_price: num(o.offer_price) })) as Offer[];
  return { offers, sources: (sources.data ?? []) as SourceStatus[] };
}

export function FeedProvider({ children }: { children: ReactNode }) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [sources, setSources] = useState<SourceStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadedAt = useRef(0);

  const load = useCallback(
    () =>
      fetchFeed().then(
        (data) => {
          setOffers(data.offers);
          setSources(data.sources);
          setError(null);
          loadedAt.current = Date.now();
        },
        (e: unknown) => setError(e instanceof Error ? e.message : String(e)),
      ),
    [],
  );

  useEffect(() => {
    let live = true;
    fetchFeed()
      .then(
        (data) => {
          if (!live) return;
          setOffers(data.offers);
          setSources(data.sources);
          loadedAt.current = Date.now();
        },
        (e: unknown) => live && setError(e instanceof Error ? e.message : String(e)),
      )
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, []);

  // Back in the app after a while (or after being offline): fetch the latest deals quietly.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Date.now() - loadedAt.current > STALE_MS) void load();
    });
    return () => sub.remove();
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const index = useMemo(() => new Map(offers.map((o) => [o.id, o])), [offers]);
  const byId = useCallback((id: string) => index.get(id), [index]);

  const value = useMemo(
    () => ({ offers, sources, loading, error, refreshing, refresh, byId }),
    [offers, sources, loading, error, refreshing, refresh, byId],
  );
  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

export function useFeed() {
  const ctx = useContext(FeedContext);
  if (!ctx) throw new Error('useFeed outside FeedProvider');
  return ctx;
}
