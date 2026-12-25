import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, C, Card, Field, Header, Screen } from '@/components/ui';
import { ajouterEtudiant, etudiants, getEtudiant, modifierEtudiant, promotions } from '@/db/edupredict.crud';

export default function FormulaireEtudiant() {
  const { id, promotion: promotionParam } = useLocalSearchParams<{ id?: string; promotion?: string }>();
  const existing = id ? getEtudiant(id) : undefined;
  const [matricule, setMatricule] = useState(existing?.matricule ?? '');
  const [prenom, setPrenom] = useState(existing?.prenom ?? '');
  const [nom, setNom] = useState(existing?.nom ?? '');
  const [sexe, setSexe] = useState<'M' | 'F'>(existing?.sexe ?? 'M');
  const [promotion, setPromotion] = useState(existing?.promotion ?? promotionParam ?? promotions[0] ?? '');
  const [error, setError] = useState('');
  const save = () => {
    if (!promotion || !promotions.includes(promotion)) return setError('Créez d’abord une promotion.');
    if (!matricule.trim() || !prenom.trim() || !nom.trim()) return setError('Matricule, prénom et nom sont obligatoires.');
    try {
      const data = { matricule: matricule.trim(), prenom: prenom.trim(), nom: nom.trim(), sexe, promotion };
      const student = id ? modifierEtudiant(id, data) : ajouterEtudiant(data);
      if (!student) return setError('Étudiant introuvable.');
      router.replace(`/etudiants/${student.id}` as any);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Enregistrement impossible.'); }
  };
  return <Screen><Header title={id ? 'Modifier étudiant' : 'Nouvel étudiant'} back />
    {promotions.length === 0 && <Button label="Créer une promotion" secondary onPress={() => router.push('/promotions/formulaire' as any)} />}
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
      {!!error && <Text accessibilityRole="alert" style={{ color: C.red, marginBottom: 10 }}>{error}</Text>}
      <Card style={{ width: '100%', maxWidth: 720, alignSelf: 'center' }}>
        <Field label="Matricule" value={matricule} onChangeText={setMatricule} placeholder="Ex. IA-2026-001" autoCapitalize="characters" />
        <Field label="Prénom" value={prenom} onChangeText={setPrenom} placeholder="Prénom" autoCapitalize="words" />
        <Field label="Nom" value={nom} onChangeText={setNom} placeholder="Nom" autoCapitalize="words" />
        <View><Text style={label}>Sexe</Text><View style={chips}>{(['M', 'F'] as const).map(value => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: sexe === value }} onPress={() => setSexe(value)} style={[chip, sexe === value && activeChip]}><Text style={[chipText, sexe === value && activeText]}>{value}</Text></Pressable>)}</View></View>
        <View><Text style={label}>Promotion</Text><View style={chips}>{promotions.map(item => { const selected = promotion === item; return <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setPromotion(item)} style={[chip, selected && activeChip]}><Text style={[chipText, selected && activeText]}>{item}</Text></Pressable>; })}</View></View>
      </Card>
      <View style={{ height: 14 }} /><Button label={id ? 'Enregistrer' : 'Ajouter'} onPress={save} />
      <Text style={{ color: C.muted, fontSize: 13, marginTop: 12, textAlign: 'center' }}>{etudiants.length} étudiants</Text>
    </ScrollView></Screen>;
}
const label = { color: C.navy, fontSize: 14, fontWeight: '700' as const, marginBottom: 8 };
const chips = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 };
const chip = { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: '#F4F6F9' };
const chipText = { color: C.navy, fontSize: 13 };
const activeChip = { backgroundColor: C.pale };
const activeText = { color: C.blue, fontWeight: '700' as const };
