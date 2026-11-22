import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BRAND_EMOJI } from '@/components/BrandTile';
import { DealGrid } from '@/components/DealGrid';
import { Freshness } from '@/components/Freshness';
import { Chip, EmptyState, Loading, SearchBar } from '@/components/ui';
import { useFeed } from '@/lib/feed';
import { useStore } from '@/lib/store';
import { t } from '@/lib/t';
import { BRANDS, SOURCES } from '@/shared/catalog';
import { ITEM_CATEGORIES } from '@/shared/categories';
import { categoryOf, offerMatches, sortOffers, type SortKey } from '@/shared/filters';
import { EMPTY_FILTERS, type CardFilter, type SourceSlug } from '@/shared/types';
import { radius, space, useColors } from '@/theme';

export default function BrandScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const c = useColors();
  const { lang } = useStore();
  const { offers, sources, loading } = useFeed();
  const brand = BRANDS.find((b) => b.slug === slug);
  const market = brand?.category === 'supermarket';

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [card, setCard] = useState<CardFilter>('all');
  const [sort, setSort] = useState<SortKey>(market ? 'discount' : 'newest');

  const all = useMemo(() => offers.filter((o) => o.brand?.slug === slug), [offers, slug]);
  const aisles = useMemo(() => {
    if (!market) return [];
    const n = new Map<string, number>();
    for (const o of all) {
      const k = categoryOf(o);
      if (k) n.set(k, (n.get(k) ?? 0) + 1);
    }
    return ITEM_CATEGORIES.filter((a) => n.get(a.key)).map((a) => ({ ...a, count: n.get(a.key)! }));
  }, [all, market]);
  const hasCards = useMemo(() => all.some((o) => o.banks.length > 0), [all]);
  const list = useMemo(
    () => sortOffers(all.filter((o) => offerMatches(o, { ...EMPTY_FILTERS, query, category, card })), sort),
    [all, query, category, card, sort],
  );

  if (loading) return <Loading />;
  if (!brand) return <EmptyState text={t('notFound', lang)} />;
  const source = SOURCES[slug as SourceSlug];
  const name = (lang === 'si' && brand.name_si) || brand.name_en;

  const header = (
    <View>
      <Stack.Screen
        options={{ title: '', headerStyle: { backgroundColor: brand.brand_color }, headerTintColor: '#fff', headerShadowVisible: false }}
      />
      <View style={[styles.banner, { backgroundColor: brand.brand_color }]}>
        <Text style={styles.emoji}>{BRAND_EMOJI[brand.slug] ?? '🍽️'}</Text>
        <Text style={styles.title}>{name}</Text>
        <View style={styles.bannerRow}>
          <View style={styles.countPill}>
            <Text style={styles.countText}>
              {all.length} {t('deals', lang)}
            </Text>
          </View>
          <Freshness sources={sources} only={[slug as SourceSlug]} lang={lang} onDark />
        </View>
        {source ? (
          <Pressable onPress={() => WebBrowser.openBrowserAsync(source.url)} style={styles.openBtn} accessibilityRole="link">
            <Text style={styles.openText}>
              {t('open', lang)} {source.site} ↗
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View style={{ marginTop: space.lg }}>
        <SearchBar value={query} onChange={setQuery} placeholder={market ? t('searchItems', lang) : t('search', lang)} />
      </View>

      {aisles.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={styles.chipsContent}>
          <Chip label={t('allDeals', lang)} on={!category} onPress={() => setCategory(null)} />
          {aisles.map((a) => (
            <Chip
              key={a.key}
              label={`${a.emoji} ${lang === 'si' ? a.si : a.en} · ${a.count}`}
              on={category === a.key}
              onPress={() => setCategory(category === a.key ? null : a.key)}
            />
          ))}
        </ScrollView>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={styles.chipsContent}>
        {(['discount', 'newest', 'price'] as const).map((k) => (
          <Chip
            key={k}
            label={t(k === 'discount' ? 'sortDiscount' : k === 'newest' ? 'sortNewest' : 'sortPrice', lang)}
            on={sort === k}
            onPress={() => setSort(k)}
            color={c.red}
          />
        ))}
        {hasCards
          ? (['credit', 'debit'] as const).map((k) => (
              <Chip key={k} label={`💳 ${t(k, lang)}`} on={card === k} onPress={() => setCard(card === k ? 'all' : k)} />
            ))
          : null}
      </ScrollView>

      <Text style={[styles.found, { color: c.textSoft }]}>
        {list.length} {t('dealsFound', lang)}
      </Text>
    </View>
  );

  return <DealGrid offers={list} header={header} empty={<EmptyState icon="search" text={t('nothing', lang)} />} />;
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: -space.lg,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    paddingBottom: space.xl,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    gap: space.sm,
  },
  emoji: { fontSize: 34 },
  title: { color: '#fff', fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  bannerRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  countPill: { backgroundColor: '#fff', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 5 },
  countText: { color: '#24140A', fontWeight: '900', fontSize: 13 },
  openBtn: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: space.xs,
  },
  openText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  chips: { marginTop: space.md, marginHorizontal: -space.lg },
  chipsContent: { paddingHorizontal: space.lg },
  found: { marginTop: space.lg, marginBottom: space.md, fontSize: 14, fontWeight: '700' },
});
