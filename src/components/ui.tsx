import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type ViewStyle } from 'react-native';

import { useFeed } from '@/lib/feed';
import { useStore } from '@/lib/store';
import { t } from '@/lib/t';
import { radius, space, useColors } from '@/theme';

export function Chip({ label, on, onPress, color }: { label: string; on?: boolean; onPress: () => void; color?: string }) {
  const c = useColors();
  const bg = on ? (color ?? c.chipOn) : c.chip;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      style={({ pressed }) => [styles.chip, { backgroundColor: bg, borderColor: on ? bg : c.border, opacity: pressed ? 0.8 : 1 }]}>
      <Text style={[styles.chipText, { color: on ? (color ? '#fff' : c.chipOnText) : c.text }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (s: string) => void; placeholder: string }) {
  const c = useColors();
  return (
    <View style={[styles.search, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Ionicons name="search" size={18} color={c.textFaint} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.textFaint}
        style={[styles.searchInput, { color: c.text }]}
        returnKeyType="search"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
      {value ? (
        <Pressable onPress={() => onChange('')} hitSlop={10} accessibilityLabel="Clear search">
          <Ionicons name="close-circle" size={18} color={c.textFaint} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const c = useColors();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: c.text }]}>{title}</Text>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={[styles.sectionAction, { color: c.red }]}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  busy,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: keyof typeof Ionicons.glyphMap;
  busy?: boolean;
  style?: ViewStyle;
}) {
  const c = useColors();
  const bg = variant === 'primary' ? c.red : variant === 'secondary' ? c.surface : 'transparent';
  const fg = variant === 'primary' ? '#fff' : c.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: variant === 'secondary' ? c.border : bg, opacity: pressed || busy ? 0.75 : 1 },
        style,
      ]}>
      {busy ? <ActivityIndicator color={fg} /> : icon ? <Ionicons name={icon} size={18} color={fg} /> : null}
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function EmptyState({ icon = 'sad-outline', text, children }: { icon?: keyof typeof Ionicons.glyphMap; text: string; children?: ReactNode }) {
  const c = useColors();
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={40} color={c.textFaint} />
      <Text style={[styles.emptyText, { color: c.textSoft }]}>{text}</Text>
      {children}
    </View>
  );
}

/** Deals couldn't load (offline, server down): the reason and a Retry button. */
export function ErrorNotice() {
  const { error, refresh, refreshing } = useFeed();
  const { lang } = useStore();
  if (!error) return null;
  return (
    <EmptyState icon="cloud-offline-outline" text={/server settings/.test(error) ? error : t('offline', lang)}>
      <Button label={t('retry', lang)} icon="refresh" onPress={refresh} busy={refreshing} style={{ marginTop: space.sm, minWidth: 180 }} />
    </EmptyState>
  );
}

export function Loading() {
  const c = useColors();
  return (
    <View style={[styles.empty, { flex: 1 }]}>
      <ActivityIndicator size="large" color={c.red} />
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, marginRight: space.sm },
  chipText: { fontSize: 13, fontWeight: '700' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: space.lg,
    height: 46,
  },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 0 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.xl, marginBottom: space.md },
  sectionTitle: { fontSize: 19, fontWeight: '900', letterSpacing: -0.3 },
  sectionAction: { fontSize: 14, fontWeight: '700' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: space.xl,
    height: 50,
  },
  buttonText: { fontSize: 16, fontWeight: '800' },
  empty: { alignItems: 'center', justifyContent: 'center', padding: space.xl, gap: space.md },
  emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
});
