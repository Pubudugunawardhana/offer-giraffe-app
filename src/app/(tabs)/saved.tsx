import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import { DealGrid } from '@/components/DealGrid';
import { Button, EmptyState, Loading } from '@/components/ui';
import { useFeed } from '@/lib/feed';
import { useStore } from '@/lib/store';
import { t } from '@/lib/t';
import { space, useColors } from '@/theme';

export default function SavedScreen() {
  const c = useColors();
  const { lang, user, saved, authReady } = useStore();
  const { offers, loading } = useFeed();
  const list = useMemo(() => offers.filter((o) => saved.has(o.id)), [offers, saved]);

  if (loading || !authReady) return <Loading />;
  if (!user) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: c.bg }}>
        <EmptyState icon="heart-outline" text={t('loginToSave', lang)}>
          <Button label={t('logIn', lang)} onPress={() => router.push('/login')} style={{ marginTop: space.sm }} />
        </EmptyState>
      </View>
    );
  }
  return (
    <DealGrid
      offers={list}
      header={<View style={{ height: space.lg }} />}
      empty={<EmptyState icon="heart-outline" text={t('savedEmpty', lang)} />}
    />
  );
}
