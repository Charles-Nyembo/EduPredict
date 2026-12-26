import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Button, C, Card, Field, Header, Screen } from '@/components/ui';
import { ajouterPromotion } from '@/db/edupredict.crud';
export default function FormulairePromotion() {
  const [nom, setNom] = useState(''); const [annee, setAnnee] = useState(String(new Date().getFullYear())); const [error, setError] = useState('');
  const enregistrer = () => { if (!nom.trim()) return setError('Le nom de la promotion est obligatoire.'); if (!annee.trim()) return setError('L’année académique est obligatoire.'); try { ajouterPromotion(nom, annee); router.replace('/promotions' as any); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Impossible de créer cette promotion.'); } };
  return <Screen><Header title="Nouvelle promotion" back /><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ width: '100%', maxWidth: 640, alignSelf: 'center', gap: 14, paddingBottom: 24 }}>
    {!!error && <Text accessibilityRole="alert" style={{ color: C.red, marginBottom: 10 }}>{error}</Text>}
    <Card><Field label="Nom de la promotion" value={nom} onChangeText={value => { setNom(value); setError(''); }} placeholder="Ex. Bac4 Informatique" autoCapitalize="words" /><Field label="Année académique" value={annee} onChangeText={value => { setAnnee(value); setError(''); }} placeholder="2026-2027" keyboardType="numbers-and-punctuation" /></Card>
    <Button label="Créer la promotion" onPress={enregistrer} />
  </ScrollView></Screen>;
}
