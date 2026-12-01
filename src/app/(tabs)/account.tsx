import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { Button, Chip } from '@/components/ui';
import { pushSupported } from '@/lib/push';
import { useStore } from '@/lib/store';
import { SITE_URL } from '@/lib/supabase';
import { t } from '@/lib/t';
import { BANKS } from '@/shared/catalog';
import { radius, space, useColors } from '@/theme';

export default function AccountScreen() {
  const c = useColors();
  const { lang, setLang, user, myCards, toggleCard, updateName, signOut, pushOn, setPush } = useStore();
  // What's typed, or the account's current name until they start typing.
  const [draft, setName] = useState<string | null>(null);
  const name = draft ?? user?.name ?? '';
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushMsg, setPushMsg] = useState<string | null>(null);

  const togglePush = async (on: boolean) => {
    setPushBusy(true);
    setPushMsg(null);
    const err = await setPush(on);
    setPushBusy(false);
    if (err) setPushMsg(err === 'denied' ? t('alertsDenied', lang) : err);
  };

  const saveName = async () => {
    setBusy(true);
    const err = await updateName(name.trim());
    setBusy(false);
    setMsg(err ?? '✓');
  };
  const has = (bank: string, card: 'credit' | 'debit') => myCards.some((m) => m.bank === bank && m.card === card);

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
        {user ? (
          <>
            <View style={styles.row}>
              <View style={[styles.avatar, { backgroundColor: c.giraffe }]}>
                <Text style={styles.avatarText}>{(user.name || user.email).slice(0, 1).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.small, { color: c.textSoft }]}>{t('signedInAs', lang)}</Text>
                <Text style={[styles.email, { color: c.text }]} numberOfLines={1}>
                  {user.email}
                </Text>
              </View>
            </View>
            <Text style={[styles.label, { color: c.textSoft }]}>{t('yourName', lang)}</Text>
            <TextInput
              value={name}
              onChangeText={(s) => {
                setName(s);
                setMsg(null);
              }}
              style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.bg }]}
              placeholder={t('name', lang)}
              placeholderTextColor={c.textFaint}
            />
            <View style={styles.row}>
              <Button label={t('saveName', lang)} variant="secondary" onPress={saveName} busy={busy} style={{ flex: 1 }} />
              {msg ? <Text style={{ color: msg === '✓' ? c.green : c.red, fontWeight: '800' }}>{msg}</Text> : null}
            </View>
          </>
        ) : (
          <>
            <Text style={[styles.text, { color: c.textSoft }]}>{t('notSignedIn', lang)}</Text>
            <Button label={t('logIn', lang)} icon="log-in-outline" onPress={() => router.push('/login')} />
          </>
        )}
      </View>

      <Text style={[styles.heading, { color: c.text }]}>{t('myCards', lang)}</Text>
      <Text style={[styles.text, { color: c.textSoft }]}>{t('myCardsHint', lang)}</Text>
      <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, opacity: user ? 1 : 0.5 }]}>
        {BANKS.map((b) => (
          <View key={b.slug} style={styles.bankRow}>
            <View style={[styles.bankDot, { backgroundColor: b.brand_color }]} />
            <Text style={[styles.bankName, { color: c.text }]} numberOfLines={1}>
              {b.short_name}
            </Text>
            {(['credit', 'debit'] as const).map((k) => (
              <Chip
                key={k}
                label={has(b.slug, k) ? `✓ ${k === 'credit' ? 'Credit' : 'Debit'}` : k === 'credit' ? 'Credit' : 'Debit'}
                on={has(b.slug, k)}
                color={b.brand_color}
                onPress={() => (user ? toggleCard({ bank: b.slug, card: k }) : router.push('/login'))}
              />
            ))}
          </View>
        ))}
      </View>

      {pushSupported ? (
        <>
          <Text style={[styles.heading, { color: c.text }]}>{t('alerts', lang)}</Text>
          <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
            <View style={styles.row}>
              <Ionicons name="notifications-outline" size={22} color={c.red} />
              <Text style={[styles.text, { color: c.text, flex: 1 }]}>{t('alertsHint', lang)}</Text>
              <Switch
                value={pushOn}
                disabled={pushBusy || !user || (!pushOn && !myCards.length)}
                onValueChange={togglePush}
                trackColor={{ true: c.red }}
                accessibilityLabel={t('alerts', lang)}
              />
            </View>
            {!user ? (
              <Text style={[styles.small, { color: c.textSoft }]}>{t('alertsNeedLogin', lang)}</Text>
            ) : !myCards.length ? (
              <Text style={[styles.small, { color: c.textSoft }]}>{t('alertsNeedCards', lang)}</Text>
            ) : null}
            {pushMsg ? (
              <>
                <Text style={[styles.small, { color: c.red }]}>{pushMsg}</Text>
                {pushMsg === t('alertsDenied', lang) ? (
                  <Button label={t('openSettings', lang)} variant="secondary" onPress={() => void Linking.openSettings()} />
                ) : null}
              </>
            ) : null}
          </View>
        </>
      ) : null}

      <Text style={[styles.heading, { color: c.text }]}>{t('language', lang)}</Text>
      <View style={styles.row}>
        <Chip label="English" on={lang === 'en'} onPress={() => setLang('en')} />
        <Chip label="සිංහල" on={lang === 'si'} onPress={() => setLang('si')} />
      </View>

      <View style={{ gap: space.md, marginTop: space.xl }}>
        <Button label={t('website', lang)} icon="globe-outline" variant="secondary" onPress={() => WebBrowser.openBrowserAsync(SITE_URL)} />
        {user ? <Button label={t('logOut', lang)} icon="log-out-outline" variant="ghost" onPress={signOut} /> : null}
      </View>

      <View style={[styles.row, { marginTop: space.xl, alignItems: 'flex-start' }]}>
        <Ionicons name="information-circle-outline" size={18} color={c.textFaint} />
        <Text style={[styles.small, { color: c.textFaint, flex: 1 }]}>{t('about', lang)}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: 60, width: '100%', maxWidth: 700, alignSelf: 'center' },
  card: { borderWidth: 1, borderRadius: radius.md, padding: space.lg, gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '900', fontSize: 20 },
  email: { fontSize: 16, fontWeight: '800' },
  small: { fontSize: 12.5, lineHeight: 18 },
  label: { fontSize: 13, fontWeight: '700' },
  input: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: space.md, height: 46, fontSize: 15 },
  text: { fontSize: 14.5, lineHeight: 21 },
  heading: { fontSize: 19, fontWeight: '900', marginTop: space.xl, marginBottom: space.xs },
  bankRow: { flexDirection: 'row', alignItems: 'center' },
  bankDot: { width: 10, height: 10, borderRadius: 5, marginRight: space.sm },
  bankName: { flex: 1, fontSize: 15, fontWeight: '800' },
});
