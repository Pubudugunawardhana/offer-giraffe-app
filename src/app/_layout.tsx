import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, useColorScheme, View } from 'react-native';

import { FeedProvider } from '@/lib/feed';
import { useNotificationTaps } from '@/lib/push';
import { AppProvider } from '@/lib/store';
import { useColors } from '@/theme';

export default function RootLayout() {
  const scheme = useColorScheme();
  const c = useColors();
  useNotificationTaps();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, background: c.bg, card: c.surface, text: c.text, border: c.border, primary: c.red } };

  return (
    <ThemeProvider value={theme}>
      <AppProvider>
        <FeedProvider>
          <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
          <Stack
            screenOptions={{
              headerTintColor: c.text,
              headerStyle: { backgroundColor: c.surface },
              headerTitleStyle: { fontWeight: '800' },
              contentStyle: { backgroundColor: c.bg },
              headerBackButtonDisplayMode: 'minimal',
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="brand/[slug]" options={{ title: '' }} />
            <Stack.Screen name="deal/[id]" options={{ title: '' }} />
            <Stack.Screen name="login" options={{ presentation: 'modal', title: '' }} />
          </Stack>
        </FeedProvider>
      </AppProvider>
    </ThemeProvider>
  );
}

/** Shown instead of a white screen if a screen crashes. Works outside the providers on purpose. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  const dark = useColorScheme() === 'dark';
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 32, backgroundColor: dark ? '#140E0A' : '#FFF8F0' }}>
      <Text style={{ fontSize: 54 }}>🦒</Text>
      <Text style={{ fontSize: 20, fontWeight: '900', textAlign: 'center', color: dark ? '#F8ECDE' : '#24140A' }}>
        Something went wrong{'\n'}යම් දෝෂයක් සිදු විය
      </Text>
      <Pressable
        onPress={retry}
        accessibilityRole="button"
        style={{ backgroundColor: '#E3262F', borderRadius: 999, paddingHorizontal: 28, paddingVertical: 14 }}>
        <Text style={{ color: '#fff', fontWeight: '900', fontSize: 16 }}>Try again · නැවත උත්සාහ කරන්න</Text>
      </Pressable>
    </View>
  );
}
