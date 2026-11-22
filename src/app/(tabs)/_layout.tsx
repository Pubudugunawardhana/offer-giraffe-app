import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { useStore } from '@/lib/store';
import { t } from '@/lib/t';
import { useColors } from '@/theme';

type IconName = keyof typeof Ionicons.glyphMap;

const icon = (name: IconName, active: IconName) => {
  function TabIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <Ionicons name={focused ? active : name} size={size} color={typeof color === 'string' ? color : undefined} />;
  }
  return TabIcon;
};

export default function TabLayout() {
  const c = useColors();
  const { lang } = useStore();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.red,
        tabBarInactiveTintColor: c.textFaint,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border },
        tabBarLabelStyle: { fontWeight: '700', fontSize: 11 },
        headerStyle: { backgroundColor: c.surface },
        headerTintColor: c.text,
        headerTitleStyle: { fontWeight: '900' },
        headerShadowVisible: false,
      }}>
      <Tabs.Screen name="index" options={{ title: t('home', lang), headerShown: false, tabBarIcon: icon('home-outline', 'home') }} />
      <Tabs.Screen
        name="supermarkets"
        options={{ title: t('supermarkets', lang), tabBarLabel: t('tabStores', lang), tabBarIcon: icon('cart-outline', 'cart') }}
      />
      <Tabs.Screen
        name="banks"
        options={{ title: t('bankOffers', lang), tabBarLabel: t('tabBanks', lang), tabBarIcon: icon('card-outline', 'card') }}
      />
      <Tabs.Screen name="saved" options={{ title: t('saved', lang), tabBarIcon: icon('heart-outline', 'heart') }} />
      <Tabs.Screen name="account" options={{ title: t('account', lang), tabBarIcon: icon('person-circle-outline', 'person-circle') }} />
    </Tabs>
  );
}
