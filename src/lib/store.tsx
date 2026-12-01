import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Lang, MyCard } from '@/shared/types';
import { disablePush, enablePush, pushEnabled } from './push';
import { storage } from './storage';
import { supabase } from './supabase';

export type AppUser = { id: string; email: string; name: string };

type Store = {
  lang: Lang;
  setLang: (l: Lang) => void;
  user: AppUser | null;
  authReady: boolean;
  saved: Set<string>;
  toggleSave: (offerId: string) => void;
  myCards: MyCard[];
  toggleCard: (card: MyCard) => void;
  updateName: (name: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  /** "Card offer alerts" are on for this phone. */
  pushOn: boolean;
  /** Turn alerts on/off. Resolves to an error message (or 'denied'), or null. */
  setPush: (on: boolean) => Promise<string | null>;
};

const StoreContext = createContext<Store | null>(null);

const LANG_KEY = 'og.lang';
const sameCard = (a: MyCard, b: MyCard) => a.bank === b.bank && a.card === b.card;
const isCard = (c: unknown): c is MyCard =>
  !!c && typeof c === 'object' && typeof (c as MyCard).bank === 'string' && ['credit', 'debit'].includes((c as MyCard).card);

/**
 * Account state, the same as the website (src/lib/store.tsx): saved deals live in
 * user_bookmarks and "My cards" in profiles.my_cards, so both stay in sync.
 */
export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (storage.getItem(LANG_KEY) === 'si' ? 'si' : 'en'));
  const [user, setUser] = useState<AppUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [myCards, setMyCards] = useState<MyCard[]>([]);
  const [pushOn, setPushOn] = useState(pushEnabled);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    storage.setItem(LANG_KEY, l);
  }, []);

  useEffect(() => {
    const load = async (u: { id: string; email?: string } | null) => {
      if (!u) {
        setUser(null);
        setSaved(new Set());
        setMyCards([]);
        setAuthReady(true);
        return;
      }
      const fallback = (u.email ?? '').split('@')[0];
      setUser({ id: u.id, email: u.email ?? '', name: fallback });
      setAuthReady(true);
      // Alerts were on: refresh this phone's token (tokens can change) without bothering the user.
      if (pushEnabled()) void enablePush(u.id);
      const [{ data: marks }, { data: profile }] = await Promise.all([
        supabase.from('user_bookmarks').select('offer_id').eq('user_id', u.id),
        supabase.from('profiles').select('display_name, my_cards').eq('id', u.id).maybeSingle(),
      ]);
      setSaved(new Set((marks ?? []).map((m) => m.offer_id as string)));
      setMyCards(Array.isArray(profile?.my_cards) ? (profile.my_cards as unknown[]).filter(isCard) : []);
      setUser({ id: u.id, email: u.email ?? '', name: profile?.display_name || fallback });
    };

    void supabase.auth.getSession().then(({ data }) => load(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') void load(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const toggleSave = useCallback(
    (offerId: string) => {
      if (!user) return;
      setSaved((prev) => {
        const next = new Set(prev);
        const on = !next.has(offerId);
        if (on) next.add(offerId);
        else next.delete(offerId);
        const row = { user_id: user.id, offer_id: offerId };
        // Supabase queries only run when awaited / then-ed.
        const query = on ? supabase.from('user_bookmarks').upsert(row) : supabase.from('user_bookmarks').delete().match(row);
        query.then(({ error }) => {
          if (!error) return;
          console.warn('save failed:', error.message);
          // Undo, so the heart shows what is really saved.
          setSaved((cur) => {
            const back = new Set(cur);
            if (on) back.delete(offerId);
            else back.add(offerId);
            return back;
          });
        });
        return next;
      });
    },
    [user],
  );

  const toggleCard = useCallback(
    (card: MyCard) => {
      if (!user) return;
      setMyCards((prev) => {
        const next = prev.some((c) => sameCard(c, card)) ? prev.filter((c) => !sameCard(c, card)) : [...prev, card];
        supabase
          .from('profiles')
          .update({ my_cards: next })
          .eq('id', user.id)
          .then(({ error }) => {
            if (!error) return;
            console.warn('cards not saved:', error.message);
            setMyCards(prev); // undo
          });
        return next;
      });
    },
    [user],
  );

  const updateName = useCallback(
    async (name: string) => {
      if (!user) return 'Not signed in';
      const { error } = await supabase.from('profiles').update({ display_name: name }).eq('id', user.id);
      if (!error) setUser({ ...user, name });
      return error?.message ?? null;
    },
    [user],
  );

  const setPush = useCallback(
    async (on: boolean) => {
      if (!on) {
        await disablePush();
        setPushOn(false);
        return null;
      }
      if (!user) return 'Not signed in';
      const err = await enablePush(user.id);
      setPushOn(!err);
      return err;
    },
    [user],
  );

  const signOut = useCallback(async () => {
    // Stop alerts for this phone first (needs the session to delete the token).
    await disablePush();
    setPushOn(false);
    await supabase.auth.signOut();
  }, []);

  const value = useMemo(
    () => ({ lang, setLang, user, authReady, saved, toggleSave, myCards, toggleCard, updateName, signOut, pushOn, setPush }),
    [lang, setLang, user, authReady, saved, toggleSave, myCards, toggleCard, updateName, signOut, pushOn, setPush],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore outside AppProvider');
  return ctx;
}
