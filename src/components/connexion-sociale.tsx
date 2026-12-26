import * as Linking from 'expo-linking';
import type { Auth } from 'firebase/auth';
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, C } from '@/components/ui';
import { connecterGithub, connecterGoogle } from '@/db/connexion-sociale';

type Fournisseur = 'Google' | 'GitHub';
const logos = {
  Google: require('../../assets/images/auth-google.png'),
  GitHub: require('../../assets/images/auth-github.png'),
};

type Props = {
  auth: Auth;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  setError: (message: string) => void;
  messageErreur: (error: unknown, provider: Fournisseur) => string;
};

export default function ConnexionSociale({ auth, busy, setBusy, setError, messageErreur }: Props) {
  const [pending, setPending] = useState<Fournisseur | null>(null);
  const [code, setCode] = useState('');
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => { request.current?.abort(); }, []);

  const login = async (provider: Fournisseur) => {
    if (busy || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(provider);
    setBusy(true);
    setError('');
    try {
      if (provider === 'Google') await connecterGoogle(auth);
      else await connecterGithub(auth, setCode, controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) setError(messageErreur(error, provider));
    } finally {
      if (request.current === controller) {
        request.current = null;
        setCode('');
        setPending(null);
        setBusy(false);
      }
    }
  };

  const cancel = () => {
    request.current?.abort();
    request.current = null;
    setCode('');
    setPending(null);
    setBusy(false);
  };

  if (code) return <View style={styles.group}>
    <Text style={styles.hint}>Copiez ce code, saisissez-le sur GitHub puis revenez dans EduPredict.</Text>
    <Text selectable style={styles.code}>{code}</Text>
    <Button label="Ouvrir GitHub" onPress={() => {
      void Linking.openURL('https://github.com/login/device').catch(() => setError('Ouvrez github.com/login/device dans votre navigateur.'));
    }} />
    <Button secondary label="Annuler" onPress={cancel} />
  </View>;

  return <View style={styles.group}>
    {(['Google', 'GitHub'] as const).map(provider => (
      <Pressable key={provider} accessibilityRole="button" disabled={busy}
        accessibilityState={{ disabled: busy, busy: pending === provider }}
        onPress={() => { void login(provider); }}
        style={({ pressed }) => [styles.button, (pressed || busy) && styles.inactive]}>
        <Image source={logos[provider]} style={provider === 'Google' ? styles.google : styles.github} />
        <Text style={styles.label}>{pending === provider ? 'Connexion à ' + provider + '…' : 'Continuer avec ' + provider}</Text>
      </Pressable>
    ))}
    <View style={styles.divider}>
      <View style={styles.line} />
      <Text style={styles.hint}>ou par courriel</Text>
      <View style={styles.line} />
    </View>
  </View>;
}

const styles = StyleSheet.create({
  group: { gap: 12 },
  button: {
    minHeight: 50, paddingHorizontal: 16, gap: 10, borderRadius: 14,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    backgroundColor: C.white, borderColor: '#C7D1DE', borderWidth: 1,
  },
  inactive: { opacity: 0.6 },
  label: { fontSize: 15, fontWeight: '600', flexShrink: 1, color: C.navy },
  google: { width: 22, height: 22 },
  github: { width: 28, height: 28 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 4 },
  line: { flex: 1, height: 1, backgroundColor: C.line },
  hint: { fontSize: 14, color: '#52667C', textAlign: 'center' },
  code: { fontWeight: '700', fontSize: 23, letterSpacing: 2, color: C.navy, textAlign: 'center' },
});
