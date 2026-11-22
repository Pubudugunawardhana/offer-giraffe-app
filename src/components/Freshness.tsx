import { StyleSheet, Text, View } from 'react-native';

import { timeAgo } from '@/lib/format';
import { t } from '@/lib/t';
import type { Lang, SourceStatus, SourceSlug } from '@/shared/types';
import { radius, useColors } from '@/theme';

/** "Updated 12 min ago" for the given sources (the latest successful check among them). */
export function Freshness({ sources, only, lang, onDark }: { sources: SourceStatus[]; only?: SourceSlug[]; lang: Lang; onDark?: boolean }) {
  const c = useColors();
  const list = only ? sources.filter((s) => only.includes(s.slug)) : sources;
  const last = list.map((s) => s.last_success_at).filter(Boolean).sort().at(-1) ?? null;
  if (!last) return null;
  return (
    <View style={[styles.pill, { backgroundColor: onDark ? 'rgba(255,255,255,0.18)' : c.surface, borderColor: onDark ? 'transparent' : c.border }]}>
      <View style={[styles.dot, { backgroundColor: c.green }]} />
      <Text style={[styles.text, { color: onDark ? '#fff' : c.textSoft }]}>
        {t('updated', lang)} {timeAgo(last, lang)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  text: { fontSize: 12, fontWeight: '700' },
});
