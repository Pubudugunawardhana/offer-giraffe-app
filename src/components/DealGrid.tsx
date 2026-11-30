import type { ReactElement } from 'react';
import { FlatList, RefreshControl, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useFeed } from '@/lib/feed';
import type { Offer } from '@/shared/types';
import { space, useColors } from '@/theme';
import { DealCard } from './DealCard';
import { ErrorNotice } from './ui';

const GAP = space.md;
const PAD = space.lg;

/** Two-column list of deals (virtualised: Keells alone has ~650 items). */
export function DealGrid({
  offers,
  header,
  empty,
  showError = true,
}: {
  offers: Offer[];
  header?: ReactElement;
  empty?: ReactElement;
  /** Off when the screen shows the load error itself (Home, at the top). */
  showError?: boolean;
}) {
  const { width } = useWindowDimensions();
  const c = useColors();
  const { refreshing, refresh, error } = useFeed();
  const cols = width >= 700 ? 3 : 2;
  const cardWidth = (Math.min(width, 900) - PAD * 2 - GAP * (cols - 1)) / cols;

  return (
    <FlatList
      key={cols}
      data={offers}
      keyExtractor={(o) => o.id}
      numColumns={cols}
      renderItem={({ item }) => <DealCard offer={item} width={cardWidth} />}
      columnWrapperStyle={{ gap: GAP }}
      contentContainerStyle={[styles.content, { backgroundColor: c.bg }]}
      ItemSeparatorComponent={() => <View style={{ height: GAP }} />}
      ListHeaderComponent={header}
      ListEmptyComponent={error && showError ? <ErrorNotice /> : empty}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.red} />}
      initialNumToRender={8}
      windowSize={7}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: c.bg }}
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: PAD, paddingBottom: 40, width: '100%', maxWidth: 900, alignSelf: 'center' },
});
