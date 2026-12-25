import { router } from 'expo-router';
import { signOut, type User } from 'firebase/auth';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { auth } from '@/db/config_firebase';
import { modifierUtilisateur, type Utilisateur } from '@/db/edupredict_firestore.crud';

type Session = {
  profil: Utilisateur;
  initiales: string;
  nouvelleConnexion: boolean;
  enregistrer: (prenom: string, nom: string) => Promise<void>;
};
const Contexte = createContext<Session | null>(null);

export function useEnseignant() {
  const session = useContext(Contexte);
  if (!session) throw new Error('Session enseignant absente.');
  return session;
}

export function profilInitial(user: User, inscription?: { prenom: string; nom: string }): Utilisateur {
  const [first, ...rest] = user.displayName?.trim().split(/\s+/) ?? [];
  return {
    id: user.uid,
    prenom: inscription?.prenom || first || user.email?.split('@')[0] || 'Enseignant',
    nom: inscription?.nom || rest.join(' '),
    email: user.email ?? '',
    role: 'enseignant',
  };
}

export function SessionEnseignant({ initial, nouvelleConnexion, children }: { initial: Utilisateur; nouvelleConnexion: boolean; children: ReactNode }) {
  const [profil, setProfil] = useState(initial);
  const initiales = ((profil.prenom[0] ?? '') + (profil.nom[0] ?? '')).toUpperCase() || 'E';
  const enregistrer = async (prenom: string, nom: string) => {
    const user = auth?.currentUser;
    if (!user || user.uid !== profil.id) throw new Error('Session expirée.');
    const champs = { prenom: prenom.trim(), nom: nom.trim(), email: user.email ?? '' };
    await modifierUtilisateur(user.uid, champs);
    setProfil({ ...profil, ...champs });
  };
  return <Contexte.Provider value={{ profil, initiales, enregistrer, nouvelleConnexion }}>{children}</Contexte.Provider>;
}

// Le navigateur Expo doit déjà être monté lors du remplacement de la route.
export function RetourAccueil() {
  const { nouvelleConnexion } = useEnseignant();
  useEffect(() => { if (nouvelleConnexion) router.replace('/'); }, [nouvelleConnexion]);
  return null;
}

export function Deconnexion({ disabled = false }: { disabled?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const quitter = async () => {
    if (!auth || busy) return;
    setBusy(true);
    setError(false);
    try {
      await signOut(auth);
    } catch {
      setBusy(false);
      setError(true);
    }
  };
  return <View>
    <Pressable accessibilityRole="button" disabled={disabled || busy} onPress={() => { void quitter(); }}
      style={({ pressed }) => ({ minHeight: 46, justifyContent: 'center', alignItems: 'center', opacity: pressed || disabled ? 0.55 : 1 })}>
      <Text style={{ color: '#B62740', fontWeight: '700', fontSize: 15 }}>{busy ? 'Déconnexion…' : 'Se déconnecter'}</Text>
    </Pressable>
    {error && <Text accessibilityRole="alert" style={{ color: '#B62740' }}>Déconnexion impossible. Réessayez.</Text>}
  </View>;
}
