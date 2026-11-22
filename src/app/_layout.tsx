import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { FeedProvider } from '@/lib/feed';
import { AppProvider } from '@/lib/store';
import { useColors } from '@/theme';

export default function RootLayout() {
  const scheme = useColorScheme();
  const c = useColors();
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
