import { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { BrandTile } from '@/components/BrandTile';
import { DealGrid } from '@/components/DealGrid';
import { Freshness } from '@/components/Freshness';
import { Loading, SectionHeader } from '@/components/ui';
import { useFeed } from '@/lib/feed';
import { useStore } from '@/lib/store';
import { t } from '@/lib/t';
import { isSupermarketOffer, SUPERMARKETS } from '@/shared/catalog';
import { sortOffers } from '@/shared/filters';
import type { SourceSlug } from '@/shared/types';
import { space } from '@/theme';

export default function SupermarketsScreen() {
  const { width } = useWindowDimensions();
  const { lang } = useStore();
  const { offers, sources, loading } = useFeed();

  const store = useMemo(() => offers.filter((o) => isSupermarketOffer(o) && o.source_kind === 'brand'), [offers]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of offers) if (o.brand && isSupermarketOffer(o)) m.set(o.brand.slug, (m.get(o.brand.slug) ?? 0) + 1);
    return m;
  }, [offers]);
  const top = useMemo(() => sortOffers(store, 'discount').slice(0, 60), [store]);

  if (loading) return <Loading />;
  const tileWidth = (Math.min(width, 900) - space.lg * 2 - space.md) / 2;

  const header = (
    <View style={{ paddingTop: space.lg }}>
      <Freshness sources={sources} only={SUPERMARKETS.map((b) => b.slug as SourceSlug)} lang={lang} />
      <View style={styles.tiles}>
        {SUPERMARKETS.map((b) => (
          <BrandTile key={b.slug} brand={b} count={counts.get(b.slug) ?? 0} lang={lang} width={tileWidth} />
        ))}
      </View>
      <SectionHeader title={t('topDiscounts', lang)} />
    </View>
  );

  return <DealGrid offers={top} header={header} />;
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.md },
});
