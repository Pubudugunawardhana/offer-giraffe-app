import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { DealGrid } from '@/components/DealGrid';
import { Freshness } from '@/components/Freshness';
import { Chip, EmptyState, Loading, SearchBar } from '@/components/ui';
import { useFeed } from '@/lib/feed';
import { useStore } from '@/lib/store';
import { t } from '@/lib/t';
import { BANK_SOURCE, BANKS } from '@/shared/catalog';
import { offerMatches, sortOffers } from '@/shared/filters';
import { EMPTY_FILTERS, type CardFilter } from '@/shared/types';
import { radius, space, useColors } from '@/theme';

export default function BankOffersScreen() {
  const c = useColors();
  const { lang, myCards } = useStore();
  const { offers, sources, loading } = useFeed();
  const [query, setQuery] = useState('');
  const [bank, setBank] = useState<string | null>(null);
  const [card, setCard] = useState<CardFilter>('all');
  const [mine, setMine] = useState(false);
  // Opened from a "new offers for your cards" alert: show only those cards.
  const { mine: mineParam } = useLocalSearchParams<{ mine?: string }>();
  const [seenParam, setSeenParam] = useState<string | undefined>();
  if (mineParam !== seenParam) {
    setSeenParam(mineParam);
    if (mineParam === '1') setMine(true);
  }

  const bankOffers = useMemo(() => offers.filter((o) => o.banks.length > 0), [offers]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of bankOffers) for (const b of o.banks) m.set(b.slug, (m.get(b.slug) ?? 0) + 1);
    return m;
  }, [bankOffers]);
  const list = useMemo(
    () =>
      sortOffers(
        bankOffers.filter((o) => offerMatches(o, { ...EMPTY_FILTERS, query, card, banks: bank ? [bank] : [], mine }, myCards)),
        'discount',
      ),
    [bankOffers, query, card, bank, mine, myCards],
  );

  if (loading) return <Loading />;

  const header = (
    <View style={{ paddingTop: space.lg }}>
      <Freshness sources={sources} only={Object.values(BANK_SOURCE)} lang={lang} />
      <View style={{ marginTop: space.md }}>
        <SearchBar value={query} onChange={setQuery} placeholder={t('search', lang)} />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={styles.chipsContent}>
        <Chip label={t('allDeals', lang)} on={!bank} onPress={() => setBank(null)} />
        {BANKS.filter((b) => counts.get(b.slug)).map((b) => (
          <Chip
            key={b.slug}
            label={`${b.short_name} · ${counts.get(b.slug)}`}
            on={bank === b.slug}
            color={b.brand_color}
            onPress={() => setBank(bank === b.slug ? null : b.slug)}
          />
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={styles.chipsContent}>
        {(['credit', 'debit'] as const).map((k) => (
          <Chip key={k} label={`💳 ${t(k, lang)}`} on={card === k} onPress={() => setCard(card === k ? 'all' : k)} />
        ))}
      </ScrollView>

      <View style={[styles.mine, { backgroundColor: c.surface, borderColor: c.border }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.mineTitle, { color: c.text }]}>{t('myCardsOnly', lang)}</Text>
          {!myCards.length ? (
            <Pressable onPress={() => router.push('/account')}>
              <Text style={[styles.mineHint, { color: c.red }]}>{t('addCardsHint', lang)} →</Text>
            </Pressable>
          ) : (
            <Text style={[styles.mineHint, { color: c.textSoft }]}>
              {myCards.map((m) => `${BANKS.find((b) => b.slug === m.bank)?.short_name ?? m.bank} ${t(m.card, lang)}`).join(' · ')}
            </Text>
          )}
        </View>
        <Switch value={mine && myCards.length > 0} onValueChange={setMine} disabled={!myCards.length} trackColor={{ true: c.red }} />
      </View>

      <Text style={[styles.found, { color: c.textSoft }]}>
        {list.length} {t('dealsFound', lang)}
      </Text>
    </View>
  );

  return <DealGrid offers={list} header={header} empty={<EmptyState icon="card-outline" text={t('nothing', lang)} />} />;
}

const styles = StyleSheet.create({
  chips: { marginTop: space.md, marginHorizontal: -space.lg },
  chipsContent: { paddingHorizontal: space.lg },
  mine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginTop: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  mineTitle: { fontSize: 15, fontWeight: '800' },
  mineHint: { fontSize: 12.5, marginTop: 2, fontWeight: '600' },
  found: { marginTop: space.lg, marginBottom: space.md, fontSize: 14, fontWeight: '700' },
});
