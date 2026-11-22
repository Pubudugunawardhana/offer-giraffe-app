import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Chip } from '@/components/ui';
import { useStore } from '@/lib/store';
import { SITE_URL, supabase } from '@/lib/supabase';
import { t } from '@/lib/t';
import { radius, space, useColors } from '@/theme';

type Mode = 'signin' | 'signup' | 'forgot';

/** Same Supabase accounts as the website. */
export default function LoginScreen() {
  const c = useColors();
  const { lang } = useStore();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const submit = async () => {
    setError(null);
    setNotice(null);
    const mail = email.trim();
    if (!mail) return setError(t('email', lang));
    setBusy(true);
    try {
      if (mode === 'forgot') {
        const { error: e } = await supabase.auth.resetPasswordForEmail(mail, { redirectTo: `${SITE_URL}/reset-password` });
        if (e) return setError(e.message);
        return setNotice(t('resetSent', lang));
      }
      if (mode === 'signup') {
        const { data, error: e } = await supabase.auth.signUp({
          email: mail,
          password,
          options: { data: { full_name: name.trim() || undefined }, emailRedirectTo: `${SITE_URL}/` },
        });
        if (e) return setError(e.message);
        if (!data.session) return setNotice(t('checkEmail', lang));
        return close();
      }
      const { error: e } = await supabase.auth.signInWithPassword({ email: mail, password });
      if (e) return setError(/invalid/i.test(e.message) ? t('wrongLogin', lang) : e.message);
      close();
    } finally {
      setBusy(false);
    }
  };

  const input = [styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.surface }];
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>🦒</Text>
        <Text style={[styles.title, { color: c.text }]}>
          {mode === 'signup' ? t('signUp', lang) : mode === 'forgot' ? t('forgot', lang) : t('logIn', lang)}
        </Text>

        {mode !== 'forgot' ? (
          <View style={styles.tabs}>
            <Chip label={t('logIn', lang)} on={mode === 'signin'} onPress={() => setMode('signin')} />
            <Chip label={t('signUp', lang)} on={mode === 'signup'} onPress={() => setMode('signup')} />
          </View>
        ) : null}

        {mode === 'signup' ? (
          <TextInput value={name} onChangeText={setName} placeholder={t('name', lang)} placeholderTextColor={c.textFaint} style={input} />
        ) : null}
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder={t('email', lang)}
          placeholderTextColor={c.textFaint}
          style={input}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
        />
        {mode !== 'forgot' ? (
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder={t('password', lang)}
            placeholderTextColor={c.textFaint}
            style={input}
            secureTextEntry
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            textContentType={mode === 'signup' ? 'newPassword' : 'password'}
            onSubmitEditing={submit}
          />
        ) : null}

        {error ? <Text style={[styles.msg, { color: c.red }]}>{error}</Text> : null}
        {notice ? <Text style={[styles.msg, { color: c.green }]}>{notice}</Text> : null}

        <Button
          label={mode === 'forgot' ? t('sendReset', lang) : mode === 'signup' ? t('signUp', lang) : t('logIn', lang)}
          onPress={submit}
          busy={busy}
          style={{ marginTop: space.sm }}
        />
        {mode === 'signin' ? <Button label={t('forgot', lang)} variant="ghost" onPress={() => setMode('forgot')} /> : null}
        {mode === 'forgot' ? <Button label={t('back', lang)} variant="ghost" onPress={() => setMode('signin')} /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.xl, gap: space.md, width: '100%', maxWidth: 480, alignSelf: 'center' },
  logo: { fontSize: 54, textAlign: 'center' },
  title: { fontSize: 26, fontWeight: '900', textAlign: 'center', marginBottom: space.sm },
  tabs: { flexDirection: 'row', justifyContent: 'center', marginBottom: space.sm },
  input: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: space.md, height: 50, fontSize: 16 },
  msg: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
});
