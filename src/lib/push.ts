import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { storage } from './storage';
import { supabase } from './supabase';

/** This phone's Expo push token while "Card offer alerts" is on. */
const TOKEN_KEY = 'og.pushToken';

export const pushSupported = true;

// Show alerts that arrive while the app is open, too.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const pushEnabled = () => !!storage.getItem(TOKEN_KEY);

/**
 * Turn alerts on for the signed-in user: ask permission, get this phone's push token and
 * save it in push_tokens. The scraper then notifies about new offers for "My cards".
 * Returns an error message, or null when it worked.
 */
export async function enablePush(userId: string): Promise<string | null> {
  try {
    // Android: the channel must exist before asking (and before getting the token).
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('deals', {
        name: 'Card offers',
        importance: AndroidImportance.HIGH,
        vibrationPattern: [0, 200, 120, 200],
        lightColor: '#E3262F',
      });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') ({ status } = await Notifications.requestPermissionsAsync());
    if (status !== 'granted') return 'denied';

    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) return 'This build has no EAS project id.';
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });

    const { error } = await supabase
      .from('push_tokens')
      .upsert({ token, user_id: userId, platform: Platform.OS, updated_at: new Date().toISOString() }, { onConflict: 'token' });
    if (error) return error.message;
    storage.setItem(TOKEN_KEY, token);
    return null;
  } catch (e) {
    // e.g. Expo Go on Android (no remote push), or no Google Play services.
    return e instanceof Error ? e.message : String(e);
  }
}

/** Alerts off (or logging out): forget this phone's token. Must run while still signed in. */
export async function disablePush(): Promise<void> {
  const token = storage.getItem(TOKEN_KEY);
  storage.removeItem(TOKEN_KEY);
  if (token) await supabase.from('push_tokens').delete().eq('token', token);
}

/** Tapping an alert opens what it is about: one deal, or the bank offers for "My cards". */
export function useNotificationTaps() {
  useEffect(() => {
    const open = (n: Notifications.Notification) => {
      const url = n.request.content.data?.url;
      if (typeof url === 'string' && url.startsWith('/')) {
        router.push(url as Href);
        Notifications.clearLastNotificationResponse();
      }
    };
    // The app was opened by tapping an alert.
    const last = Notifications.getLastNotificationResponse();
    if (last?.notification) open(last.notification);
    const sub = Notifications.addNotificationResponseReceivedListener((r) => open(r.notification));
    return () => sub.remove();
  }, []);
}
