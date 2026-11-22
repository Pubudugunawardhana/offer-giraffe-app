import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EmptyState, Loading } from '@/components/ui';
import { useFeed } from '@/lib/feed';
import { accentOf, badgeOf, descriptionOf, imageUri, isPackshot, rs, sourceLabel, titleOf, validity } from '@/lib/format';
import { useStore } from '@/lib/store';
import { SITE_URL } from '@/lib/supabase';
import { t } from '@/lib/t';
import { sourceSite } from '@/shared/catalog';
import { CARD_TYPE_LABELS } from '@/shared/i18n';
import { radius, space, useColors } from '@/theme';

export default function DealScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { lang, saved, toggleSave, user } = useStore();
  const { byId, loading } = useFeed();
  const [copied, setCopied] = useState(false);
  const offer = byId(id);

  if (loading) return <Loading />;
  if (!offer) return <EmptyState icon="pricetag-outline" text={t('notFound', lang)} />;

  const uri = imageUri(offer.image_url, 828);
  const packshot = isPackshot(offer);
  const title = titleOf(offer, lang);
  const description = descriptionOf(offer, lang);
  const isSaved = saved.has(offer.id);
  const showWas = offer.original_price != null && offer.offer_price != null && offer.original_price > offer.offer_price;
  const until = validity(offer, lang);

  const share = () =>
    Share.share({ message: `${title} — ${badgeOf(offer, lang)}\n${SITE_URL}/deal/${offer.id}` }).catch(() => undefined);
  const copyCode = async () => {
    if (!offer.promo_code) return;
    await Clipboard.setStringAsync(offer.promo_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        <View style={[styles.media, { backgroundColor: packshot ? '#fff' : c.surfaceAlt }]}>
          {uri ? (
            <Image source={{ uri }} style={[StyleSheet.absoluteFill, packshot && styles.packshot]} contentFit={packshot ? 'contain' : 'cover'} transition={200} />
          ) : (
            <View style={[StyleSheet.absoluteFill, styles.noImage, { backgroundColor: accentOf(offer) }]}>
              <Text style={styles.noImageText}>{offer.merchant_name ?? sourceLabel(offer)}</Text>
            </View>
          )}
          <View style={[styles.badge, { backgroundColor: c.red }]}>
            <Text style={styles.badgeText}>{badgeOf(offer, lang)}</Text>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={[styles.source, { color: accentOf(offer) }]}>{sourceLabel(offer).toUpperCase()}</Text>
          <Text style={[styles.title, { color: c.text }]}>{title}</Text>
          {offer.merchant_name && offer.source_kind === 'bank' ? (
            <Text style={[styles.merchant, { color: c.textSoft }]}>📍 {offer.merchant_name}</Text>
          ) : null}

          {offer.offer_price != null ? (
            <View style={styles.priceRow}>
              <Text style={[styles.price, { color: c.text }]}>{rs(offer.offer_price)}</Text>
              {showWas ? <Text style={[styles.was, { color: c.textFaint }]}>{rs(offer.original_price)}</Text> : null}
            </View>
          ) : null}

          {description ? <Text style={[styles.text, { color: c.textSoft }]}>{description}</Text> : null}
          {until ? (
            <View style={styles.row}>
              <Ionicons name="time-outline" size={16} color={c.textSoft} />
              <Text style={[styles.meta, { color: c.textSoft }]}>{until}</Text>
            </View>
          ) : null}

          {offer.banks.length ? (
            <View style={[styles.box, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Text style={[styles.boxTitle, { color: c.text }]}>{t('validCards', lang)}</Text>
              {offer.banks.map((b) => (
                <View key={`${b.slug}-${b.card_type}`} style={styles.bankRow}>
                  <View style={[styles.bankDot, { backgroundColor: b.brand_color }]} />
                  <Text style={[styles.bankName, { color: c.text }]}>{(lang === 'si' && b.name_si) || b.name_en}</Text>
                  <Text style={[styles.bankType, { color: c.textSoft }]}>
                    {CARD_TYPE_LABELS[b.card_type][lang]}
                    {b.discount_percent ? ` · ${b.discount_percent}%` : ''}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          {offer.promo_code ? (
            <Pressable onPress={copyCode} style={[styles.code, { borderColor: c.red }]} accessibilityRole="button">
              <View>
                <Text style={[styles.codeLabel, { color: c.textSoft }]}>{t('promoCode', lang)}</Text>
                <Text style={[styles.codeText, { color: c.text }]}>{offer.promo_code}</Text>
              </View>
              <Text style={[styles.copy, { color: c.red }]}>{copied ? `✓ ${t('copied', lang)}` : t('copy', lang)}</Text>
            </Pressable>
          ) : null}

          {offer.terms ? (
            <View style={[styles.box, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Text style={[styles.boxTitle, { color: c.text }]}>{t('terms', lang)}</Text>
              <Text style={[styles.terms, { color: c.textSoft }]}>{offer.terms}</Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            <Button
              label={isSaved ? t('savedOne', lang) : t('save', lang)}
              icon={isSaved ? 'heart' : 'heart-outline'}
              variant="secondary"
              onPress={() => (user ? toggleSave(offer.id) : router.push('/login'))}
              style={{ flex: 1 }}
            />
            <Button label={t('share', lang)} icon="share-outline" variant="secondary" onPress={share} style={{ flex: 1 }} />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + space.md, backgroundColor: c.surface, borderColor: c.border }]}>
        <Button
          label={`${t('getItOn', lang)} ${sourceSite(offer.source)} ↗`}
          onPress={() => WebBrowser.openBrowserAsync(offer.source_url)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  media: { width: '100%', aspectRatio: 1.25, maxHeight: 460 },
  packshot: { margin: '10%' },
  noImage: { alignItems: 'center', justifyContent: 'center', padding: space.xl },
  noImageText: { color: '#fff', fontSize: 26, fontWeight: '900', textAlign: 'center' },
  badge: { position: 'absolute', left: space.lg, bottom: space.lg, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  badgeText: { color: '#fff', fontWeight: '900', fontSize: 16 },
  body: { padding: space.lg, gap: space.md, width: '100%', maxWidth: 760, alignSelf: 'center' },
  source: { fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  title: { fontSize: 24, fontWeight: '900', lineHeight: 30, letterSpacing: -0.3 },
  merchant: { fontSize: 15, fontWeight: '700' },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: space.sm },
  price: { fontSize: 26, fontWeight: '900' },
  was: { fontSize: 16, textDecorationLine: 'line-through' },
  text: { fontSize: 15, lineHeight: 22 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { fontSize: 14, fontWeight: '600' },
  box: { borderWidth: 1, borderRadius: radius.md, padding: space.lg, gap: space.sm },
  boxTitle: { fontSize: 15, fontWeight: '900' },
  bankRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  bankDot: { width: 10, height: 10, borderRadius: 5 },
  bankName: { fontSize: 14, fontWeight: '700', flex: 1 },
  bankType: { fontSize: 13, fontWeight: '600' },
  code: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    padding: space.lg,
  },
  codeLabel: { fontSize: 12, fontWeight: '700' },
  codeText: { fontSize: 20, fontWeight: '900', letterSpacing: 1.5 },
  copy: { fontSize: 15, fontWeight: '900' },
  terms: { fontSize: 13.5, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: space.md, marginTop: space.sm },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.lg, paddingTop: space.md, borderTopWidth: 1 },
});
