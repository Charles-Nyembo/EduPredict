import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Deconnexion, useEnseignant } from '@/components/session';
import { Button, C, Card, Field, Header, Screen } from '@/components/ui';
import { auth } from '@/db/config_firebase';
import { synchroniserSQLiteVersFirestore } from '@/db/synchroniser_sqlite_firestore';

const fournisseurs: Record<string, string> = {
  'google.com': 'Google',
  'github.com': 'GitHub',
  password: 'Courriel',
};

export default function ProfilFirestore() {
  const db = useSQLiteContext();
  const { profil, initiales, enregistrer } = useEnseignant();
  const [prenom, setPrenom] = useState(profil.prenom);
  const [nom, setNom] = useState(profil.nom);
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState(false);
  const [action, setAction] = useState<'profil' | 'transfert' | null>(null);
  const busy = action !== null;
  const user = auth?.currentUser;
  const providers = user?.providerData.map(item => fournisseurs[item.providerId] ?? item.providerId).join(' · ');

  const executer = async (operation: 'profil' | 'transfert') => {
    if (busy) return;
    setMessage('');
    setErreur(false);
    setAction(operation);
    try {
      if (operation === 'profil') {
        if (!prenom.trim() || !nom.trim()) {
          setErreur(true);
          setMessage('Saisissez un prénom et un nom pour enregistrer le profil.');
          return;
        }
        await enregistrer(prenom, nom);
        setPrenom(prenom.trim());
        setNom(nom.trim());
        setMessage('Profil enregistré.');
      } else {
        const result = await synchroniserSQLiteVersFirestore(db);
        setMessage(result.total ? result.total + ' documents envoyés vers Firestore.' : 'Aucune donnée locale à envoyer.');
      }
    } catch (cause) {
      setErreur(true);
      const code = cause && typeof cause === 'object' && 'code' in cause
        ? String((cause as { code: unknown }).code)
        : '';
      setMessage(operation === 'profil'
        ? 'Enregistrement du profil impossible.'
        : code === 'permission-denied'
          ? 'Transfert refusé par Firestore. Publiez les règles firestore.rules puis vérifiez que le compte enseignant est connecté.'
          : `Transfert interrompu${code ? ` (${code})` : ''}. Vérifiez la connexion puis réessayez.`);
    } finally {
      setAction(null);
    }
  };

  const confirmSync = () => {
    const message = 'Les données locales remplaceront les valeurs des documents Firestore de même identifiant.';
    if (Platform.OS === 'web') {
      if (window.confirm(message)) void executer('transfert');
      return;
    }
    Alert.alert('Envoyer les données SQLite ?', message, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Synchroniser', onPress: () => { void executer('transfert'); } },
    ]);
  };

  return <Screen>
    <Header title="Mon profil" eyebrow="Espace enseignant" back profil={false} />
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.contenu}>
      <Card>
        <View style={styles.identite}>
          <View style={styles.avatar}><Text style={styles.initiales}>{initiales}</Text></View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.titre}>{profil.prenom} {profil.nom}</Text>
            <Text selectable style={styles.detail}>{user?.email || 'Courriel non communiqué'}</Text>
            <Text style={styles.fournisseur}>{providers || 'Enseignant'}</Text>
          </View>
        </View>
        <Field label="Prénom" editable={!busy} value={prenom} onChangeText={setPrenom} autoCapitalize="words" placeholder="Prénom" />
        <Field label="Nom" editable={!busy} value={nom} onChangeText={setNom} autoCapitalize="words" placeholder="Nom" />
        <Button disabled={busy} label={action === 'profil' ? 'Enregistrement…' : 'Enregistrer le profil'} onPress={() => { void executer('profil'); }} />
      </Card>
      {!!message && <Text accessibilityRole="alert" style={{ color: erreur ? C.red : C.green }}>{message}</Text>}
      <Deconnexion disabled={busy} />
      <Card>
        <Text style={styles.titre}>Données de cet appareil</Text>
        <Text style={styles.detail}>Envoyez les promotions, cours, étudiants, notes, présences et prédictions vers Firestore.</Text>
        <Button secondary disabled={busy} label={action === 'transfert' ? 'Transfert…' : 'Synchroniser SQLite vers Firestore'} onPress={confirmSync} />
      </Card>
    </ScrollView>
  </Screen>;
}

const styles = StyleSheet.create({
  contenu: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 14, paddingBottom: 32 },
  identite: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center' },
  initiales: { color: C.blue, fontSize: 21, fontWeight: '800' },
  titre: { fontSize: 18, fontWeight: '800', color: C.navy },
  detail: { color: '#53657A', lineHeight: 20 },
  fournisseur: { color: C.blue, fontWeight: '700' },
});
