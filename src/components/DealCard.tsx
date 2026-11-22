import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { accentOf, badgeOf, imageUri, isPackshot, rs, sourceLabel, titleOf } from '@/lib/format';
import { useStore } from '@/lib/store';
import type { Offer } from '@/shared/types';
import { radius, space, useColors } from '@/theme';

function DealCardBase({ offer, width }: { offer: Offer; width: number }) {
  const c = useColors();
  const { lang, saved, toggleSave, user } = useStore();
  const uri = imageUri(offer.image_url);
  const packshot = isPackshot(offer);
  const accent = accentOf(offer);
  const isSaved = saved.has(offer.id);
  const showWas = offer.original_price != null && offer.offer_price != null && offer.original_price > offer.offer_price;

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/deal/[id]', params: { id: offer.id } })}
      style={({ pressed }) => [
        styles.card,
        { width, backgroundColor: c.surface, borderColor: c.border, transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}
      accessibilityRole="button"
      accessibilityLabel={titleOf(offer, lang)}>
      <View style={[styles.media, { backgroundColor: packshot ? '#FFFFFF' : c.surfaceAlt }]}>
        {uri ? (
          <Image
            source={{ uri }}
            style={[StyleSheet.absoluteFill, packshot && styles.packshot]}
            contentFit={packshot ? 'contain' : 'cover'}
            transition={150}
            recyclingKey={offer.id}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.noImage, { backgroundColor: accent }]}>
            <Text style={styles.noImageText} numberOfLines={2}>
              {offer.merchant_name ?? offer.brand?.name_en ?? sourceLabel(offer)}
            </Text>
          </View>
        )}
        <View style={[styles.badge, { backgroundColor: c.red }]}>
          <Text style={styles.badgeText} numberOfLines={1}>
            {badgeOf(offer, lang)}
          </Text>
        </View>
        {user ? (
          <Pressable
            onPress={() => toggleSave(offer.id)}
            hitSlop={8}
            style={styles.heart}
            accessibilityLabel={isSaved ? 'Remove from saved' : 'Save deal'}>
            <Ionicons name={isSaved ? 'heart' : 'heart-outline'} size={18} color={isSaved ? c.red : '#24140A'} />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.body}>
        <View style={styles.sourceRow}>
          <View style={[styles.dot, { backgroundColor: accent }]} />
          <Text style={[styles.source, { color: c.textSoft }]} numberOfLines={1}>
            {sourceLabel(offer).toUpperCase()}
          </Text>
        </View>
        <Text style={[styles.title, { color: c.text }]} numberOfLines={2}>
          {titleOf(offer, lang)}
        </Text>
        {offer.offer_price != null ? (
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: c.text }]}>{rs(offer.offer_price)}</Text>
            {showWas ? <Text style={[styles.was, { color: c.textFaint }]}>{rs(offer.original_price)}</Text> : null}
          </View>
        ) : offer.merchant_name && offer.source_kind === 'bank' ? (
          <Text style={[styles.merchant, { color: c.textSoft }]} numberOfLines={1}>
            {offer.merchant_name}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export const DealCard = memo(DealCardBase);

const styles = StyleSheet.create({
  card: { borderRadius: radius.md, borderWidth: 1, overflow: 'hidden' },
  media: { aspectRatio: 1, width: '100%' },
  packshot: { margin: '8%' },
  noImage: { alignItems: 'center', justifyContent: 'center', padding: space.md },
  noImageText: { color: '#fff', fontWeight: '900', fontSize: 16, textAlign: 'center' },
  badge: { position: 'absolute', top: 8, left: 8, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, maxWidth: '75%' },
  badgeText: { color: '#fff', fontWeight: '900', fontSize: 12 },
  heart: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: space.md, gap: 4 },
  sourceRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  source: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.6, flex: 1 },
  title: { fontSize: 14, fontWeight: '700', lineHeight: 19 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
  price: { fontSize: 15, fontWeight: '900' },
  was: { fontSize: 12, textDecorationLine: 'line-through' },
  merchant: { fontSize: 12, fontWeight: '600' },
});
