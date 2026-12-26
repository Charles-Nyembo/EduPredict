import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, type User } from 'firebase/auth';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import ConnexionSociale from '@/components/connexion-sociale';
import { changerModeWeb } from '@/db/connexion-sociale';
import { Button, C, Card, Field, Screen } from '@/components/ui';
import { auth, firebaseConfigured } from '@/db/config_firebase';
import { Deconnexion, profilInitial, SessionEnseignant } from '@/components/session';
import { initialiserProfil, type Utilisateur } from '@/db/edupredict_firestore.crud';

function messageErreurAuth(cause: unknown, provider?: 'Google' | 'GitHub') {
  const code = typeof cause === 'object' && cause !== null && 'code' in cause ? String((cause as { code: unknown }).code) : '';
  if (code === 'auth/configuration-not-found') return 'Firebase Authentication n’est pas activé pour ce projet.';
  if (code === 'auth/operation-not-allowed') return `La connexion ${provider ? 'avec ' + provider : 'par courriel'} n’est pas activée dans Firebase.`;
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return '';
  if (code === 'auth/popup-blocked') return 'Autorisez les fenêtres de connexion dans votre navigateur, puis réessayez.';
  if (code === 'auth/unauthorized-domain') return 'Ajoutez ce domaine aux domaines autorisés de Firebase Authentication.';
  if (code === 'auth/email-already-in-use') return 'Cette adresse possède déjà un compte. Connectez-vous ou utilisez une autre adresse.';
  if (code === 'auth/weak-password') return 'Utilisez un mot de passe d’au moins 6 caractères.';
  if (code === 'auth/invalid-credential') return provider ? `Autorisation ${provider} invalide. Relancez la connexion.` : 'Courriel ou mot de passe incorrect.';
  if (code === 'auth/invalid-email') return 'Cette adresse courriel n’est pas valide.';
  return cause instanceof Error ? cause.message : 'Connexion impossible.';
}

export default function FirestoreGate({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>();
  const [profil, setProfil] = useState<Utilisateur | null>(null);
  const [retry, setRetry] = useState(0);
  const [profilErreur, setProfilErreur] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inscription = useRef<{ prenom: string; nom: string } | undefined>(undefined);
  const [nouvelleConnexion, setNouvelleConnexion] = useState(false);

  useEffect(() => {
    if (!auth) return;
    let precedent: User | null | undefined;
    return onAuthStateChanged(auth, next => {
      setNouvelleConnexion(precedent !== undefined && !!next);
      precedent = next;
      setProfil(null); setProfilErreur(''); setPassword(''); setEmail(''); setNom(''); setPrenom(''); setRegister(false); setError('');
      if (!next) {
        inscription.current = undefined;
        if (changerModeWeb(false)) { setUser(undefined); return; }
      }
      setUser(next);
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    initialiserProfil(profilInitial(user, inscription.current)).then(result => {
      if (!active || auth?.currentUser?.uid !== user.uid) return;
      inscription.current = undefined;
      if (changerModeWeb(true)) return;
      setProfil(result);
    }).catch(cause => {
      if (!active) return;
      setProfilErreur(cause?.code === 'permission-denied'
        ? 'Accès au profil refusé. Vérifiez les règles Firestore de la collection utilisateurs.'
        : cause?.message === 'role-invalide' ? 'Ce compte ne possède pas de profil enseignant.'
          : 'Impossible de charger le profil. Vérifiez la connexion et réessayez.');
    });
    return () => { active = false; };
  }, [user, retry]);

  const firebaseAuth = auth;
  if (!firebaseConfigured || !firebaseAuth) return <Screen><Text>Firebase Authentication est indisponible.</Text></Screen>;
  if (user && profilErreur) return <Screen><Card style={styles.message}><Text accessibilityRole="alert" style={{ color: C.red }}>{profilErreur}</Text><Button label="Réessayer" onPress={() => { setProfilErreur(''); setRetry(value => value + 1); }} /><Deconnexion /></Card></Screen>;
  if (user === undefined || (user && !profil)) return <View style={styles.attente}><ActivityIndicator color={C.blue} /><Text style={styles.aide}>Ouverture de votre espace…</Text></View>;
  if (user && profil) return <SessionEnseignant key={user.uid} initial={profil} nouvelleConnexion={nouvelleConnexion}>{children}</SessionEnseignant>;

  const submit = async () => {
    if (busy) return;
    if (!email.trim() || !password) { setError('Saisissez votre courriel et votre mot de passe.'); return; }
    if (register && (!nom.trim() || !prenom.trim())) { setError('Le nom et le prénom sont requis.'); return; }
    setError(''); setBusy(true);
    try {
      if (register) { inscription.current = { nom: nom.trim(), prenom: prenom.trim() }; await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password); }
      else await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
    } catch (cause) { inscription.current = undefined; setError(messageErreurAuth(cause)); }
    finally { setBusy(false); }
  };

  return <Screen><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.container}>
    <View style={{ gap: 6 }}><Text style={styles.marque}>EduPredict</Text><Text style={styles.titre}>{register ? 'Créer mon compte' : 'Espace enseignant'}</Text><Text style={styles.aide}>{register ? 'Inscrivez-vous avec votre compte préféré.' : 'Connectez-vous pour retrouver vos étudiants.'}</Text></View>
    <Card style={styles.form}>{!!error && <Text accessibilityRole="alert" style={{ color: C.red }}>{error}</Text>}
      <ConnexionSociale auth={firebaseAuth} busy={busy} setBusy={setBusy} setError={setError} messageErreur={messageErreurAuth} />
      {register && <><Field label="Prénom" editable={!busy} value={prenom} onChangeText={setPrenom} autoCapitalize="words" placeholder="Prénom" /><Field label="Nom" editable={!busy} value={nom} onChangeText={setNom} autoCapitalize="words" placeholder="Nom" /></>}
      <Field label="Courriel" editable={!busy} value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" autoCorrect={false} autoCapitalize="none" placeholder="enseignant@ecole.cd" />
      <Field label="Mot de passe" editable={!busy} value={password} onChangeText={setPassword} secureTextEntry autoComplete={register ? 'new-password' : 'current-password'} returnKeyType="done" onSubmitEditing={submit} placeholder={register ? '6 caractères minimum' : 'Votre mot de passe'} />
      <Button disabled={busy} label={busy ? 'Veuillez patienter…' : register ? 'Créer le compte' : 'Se connecter'} onPress={submit} />
    </Card>
    <Pressable accessibilityRole="button" disabled={busy} style={styles.lien} onPress={() => { setRegister(value => !value); setPassword(''); setError(''); }}><Text style={{ color: C.blue, fontWeight: '700' }}>{register ? 'J’ai déjà un compte' : 'Créer un compte enseignant'}</Text></Pressable>
  </ScrollView></Screen>;
}

const styles = StyleSheet.create({
  container: { paddingVertical: 24, width: '100%', maxWidth: 620, alignSelf: 'center', gap: 18, flexGrow: 1, justifyContent: 'center' },
  form: { width: '100%', maxWidth: 560, alignSelf: 'center', padding: 20, gap: 16 },
  message: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  attente: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14, backgroundColor: C.bg },
  marque: { fontSize: 18, fontWeight: '800', color: C.blue },
  titre: { fontSize: 28, fontWeight: '800', color: C.navy, letterSpacing: -0.6 },
  aide: { fontSize: 15, color: '#52667C', lineHeight: 21 },
  lien: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
