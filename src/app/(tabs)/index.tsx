import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandTile } from '@/components/BrandTile';
import { DealCard } from '@/components/DealCard';
import { DealGrid } from '@/components/DealGrid';
import { Freshness } from '@/components/Freshness';
import { EmptyState, Loading, SearchBar, SectionHeader } from '@/components/ui';
import { useFeed } from '@/lib/feed';
import { useStore } from '@/lib/store';
import { t } from '@/lib/t';
import { isSupermarketOffer, RESTAURANTS, SUPERMARKETS } from '@/shared/catalog';
import { offerMatches, popularBankOffers, sortOffers } from '@/shared/filters';
import { EMPTY_FILTERS } from '@/shared/types';
import { radius, space, useColors } from '@/theme';

export default function HomeScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { lang } = useStore();
  const { offers, sources, loading, error } = useFeed();
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of offers) if (o.brand) m.set(o.brand.slug, (m.get(o.brand.slug) ?? 0) + 1);
    return m;
  }, [offers]);

  const bankOffers = useMemo(() => offers.filter((o) => o.source_kind === 'bank'), [offers]);
  const popularBanks = useMemo(() => popularBankOffers(bankOffers, 12), [bankOffers]);
  const latest = useMemo(
    () => sortOffers(offers.filter((o) => o.source_kind === 'brand' && !isSupermarketOffer(o)), 'newest'),
    [offers],
  );
  const searching = query.trim().length > 0;
  const results = useMemo(
    () => (searching ? sortOffers(offers.filter((o) => offerMatches(o, { ...EMPTY_FILTERS, query })), 'discount') : []),
    [offers, query, searching],
  );

  if (loading) return <Loading />;

  const tileWidth = (Math.min(width, 900) - space.lg * 2 - space.md) / 2;
  const header = (
    <View>
      <View style={[styles.hero, { paddingTop: insets.top + space.lg, backgroundColor: c.red }]}>
        <View style={styles.brandRow}>
          <Text style={styles.logo}>🦒</Text>
          <Text style={styles.appName}>Offer Giraffe</Text>
        </View>
        <Text style={styles.tagline}>{t('tagline', lang)}</Text>
        <Freshness sources={sources} lang={lang} onDark />
        <View style={{ marginTop: space.lg }}>
          <SearchBar value={query} onChange={setQuery} placeholder={t('search', lang)} />
        </View>
      </View>

      {error ? <EmptyState icon="cloud-offline-outline" text={t('loadError', lang)} /> : null}

      {searching ? (
        <SectionHeader title={`${results.length} ${t('dealsFound', lang)}`} />
      ) : (
        <>
          <SectionHeader title={t('restaurants', lang)} />
          <View style={styles.tiles}>
            {RESTAURANTS.map((b) => (
              <BrandTile key={b.slug} brand={b} count={counts.get(b.slug) ?? 0} lang={lang} width={tileWidth} />
            ))}
          </View>

          <SectionHeader title={t('supermarkets', lang)} action={t('seeAll', lang)} onAction={() => router.push('/supermarkets')} />
          <View style={styles.tiles}>
            {SUPERMARKETS.map((b) => (
              <BrandTile key={b.slug} brand={b} count={counts.get(b.slug) ?? 0} lang={lang} width={tileWidth} />
            ))}
          </View>

          {popularBanks.length ? (
            <>
              <SectionHeader title={t('popularBank', lang)} action={t('seeAll', lang)} onAction={() => router.push('/banks')} />
              <FlatList
                horizontal
                data={popularBanks}
                keyExtractor={(o) => o.id}
                renderItem={({ item }) => <DealCard offer={item} width={170} />}
                ItemSeparatorComponent={() => <View style={{ width: space.md }} />}
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -space.lg }}
                contentContainerStyle={{ paddingHorizontal: space.lg }}
              />
            </>
          ) : null}

          <SectionHeader title={t('latest', lang)} />
        </>
      )}
    </View>
  );

  return (
    <DealGrid
      offers={searching ? results : latest}
      header={header}
      empty={searching ? <EmptyState icon="search" text={t('nothing', lang)} /> : undefined}
    />
  );
}

const styles = StyleSheet.create({
  hero: {
    marginHorizontal: -space.lg,
    paddingHorizontal: space.lg,
    paddingBottom: space.xl,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    gap: space.sm,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  logo: { fontSize: 30 },
  appName: { color: '#fff', fontSize: 26, fontWeight: '900', letterSpacing: -0.5 },
  tagline: { color: 'rgba(255,255,255,0.9)', fontSize: 15, fontWeight: '600', marginBottom: space.xs },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
});
