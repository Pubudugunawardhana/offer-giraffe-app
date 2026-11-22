import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Brand, Lang } from '@/shared/types';
import { radius, space, useColors } from '@/theme';

const EMOJI: Record<string, string> = {
  kfc: '🍗',
  'pizza-hut': '🍕',
  dominos: '🛵',
  keells: '🛒',
  cargills: '🛍️',
  sathosa: '🧺',
  glomark: '🛍️',
};

export function BrandTile({ brand, count, lang, width }: { brand: Brand; count: number; lang: Lang; width: number }) {
  const c = useColors();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/brand/[slug]', params: { slug: brand.slug } })}
      style={({ pressed }) => [styles.tile, { width, backgroundColor: c.surface, borderColor: c.border, opacity: pressed ? 0.85 : 1 }]}
      accessibilityRole="button">
      <View style={[styles.icon, { backgroundColor: brand.brand_color }]}>
        <Text style={styles.emoji}>{EMOJI[brand.slug] ?? '🍽️'}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.name, { color: c.text }]} numberOfLines={1}>
          {(lang === 'si' && brand.name_si) || brand.name_en}
        </Text>
        <Text style={[styles.count, { color: c.textSoft }]}>
          {count} {lang === 'si' ? 'දීමනා' : count === 1 ? 'deal' : 'deals'}
        </Text>
      </View>
    </Pressable>
  );
}

export { EMOJI as BRAND_EMOJI };

const styles = StyleSheet.create({
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  icon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 22 },
  name: { fontSize: 15, fontWeight: '800' },
  count: { fontSize: 12.5, marginTop: 2 },
});
