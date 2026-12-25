import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { Button, C, Card, Header, Screen } from '@/components/ui';
import { Deconnexion } from '@/components/session';
import { auth } from '@/db/config_firebase';

const pages = [
  ['Étudiants', '/firestore/etudiants'],
  ['Promotions', '/firestore/promotions'],
  ['Cours', '/firestore/cours'],
  ['Notes', '/firestore/notes'],
  ['Présences', '/firestore/presences'],
  ['Prédictions', '/firestore/predictions'],
  ['Alertes temps réel', '/firestore/alertes'],
  ['Profil enseignant', '/firestore/profil'],
] as const;

export default function TableauDeBordFirestore() {
  return <Screen><Header title="EduPredict" eyebrow="Version Firestore" /><ScrollView><Card><Text style={{ color: C.navy, fontWeight: '700' }}>Connecté : {auth?.currentUser?.email ?? auth?.currentUser?.displayName ?? 'Enseignant'}</Text><Text style={{ color: C.muted }}>Données enregistrées dans le projet Firebase edupredict-155a9.</Text></Card><View style={{ height: 12 }} />{pages.map(([label, path]) => <View key={path} style={{ marginBottom: 8 }}><Button secondary label={label} onPress={() => router.push(path as any)} /></View>)}<Deconnexion /></ScrollView></Screen>;
}
