import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, C, Card, Field, Header, Screen } from '@/components/ui';
import { ajouterEtudiant, etudiants, getEtudiant, modifierEtudiant, promotions } from '@/services/donnees';

export default function FormulaireEtudiant() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = id ? getEtudiant(id) : undefined;
  const [prenom, setPrenom] = useState(existing?.prenom ?? '');
  const [nom, setNom] = useState(existing?.nom ?? '');
  const [email, setEmail] = useState(existing?.email ?? '');
  const [promotion, setPromotion] = useState(existing?.promotion ?? promotions[0]);
  const [error, setError] = useState('');
  useEffect(() => {
    if (id) {
      const student = getEtudiant(id);
      if (student) { setPrenom(student.prenom); setNom(student.nom); setEmail(student.email); setPromotion(student.promotion); }
    }
  }, [id]);
  const save = () => {
    if (!prenom.trim() || !nom.trim() || !email.trim() || !email.includes('@')) { setError('Prénom, nom et courriel valide requis.'); return; }
    const data = { prenom: prenom.trim(), nom: nom.trim(), email: email.trim(), promotion };
    const student = id ? modifierEtudiant(id, data) : ajouterEtudiant(data);
    if (!student) { setError('Étudiant introuvable.'); return; }
    router.replace(`/etudiants/${student.id}` as any);
  };
  return <Screen><Header title={id ? 'Modifier étudiant' : 'Nouvel étudiant'} back /><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>{error ? <Text accessibilityRole="alert" style={{ color: C.red, marginBottom: 10 }}>{error}</Text> : null}<Card><Field label="Prénom" value={prenom} onChangeText={value => { setPrenom(value); setError(''); }} placeholder="Prénom" autoCapitalize="words" /><Field label="Nom" value={nom} onChangeText={value => { setNom(value); setError(''); }} placeholder="Nom" autoCapitalize="words" /><Field label="Courriel" value={email} onChangeText={value => { setEmail(value); setError(''); }} placeholder="nom@ecole.cd" keyboardType="email-address" autoCapitalize="none" /><View><Text style={label}>Promotion</Text><View style={chips}>{promotions.map(item => { const selected = promotion === item; return <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setPromotion(item)} style={[chip, selected && activeChip]}><Text style={[chipText, selected && activeText]}>{item}</Text></Pressable>; })}</View></View></Card><View style={{ height: 14 }} /><Button label={id ? 'Enregistrer' : 'Ajouter'} onPress={save} /><Text style={{ color: C.muted, fontSize: 12, marginTop: 12, textAlign: 'center' }}>{etudiants.length} étudiants</Text></ScrollView></Screen>;
}

const label = { color: C.navy, fontSize: 13, fontWeight: '700' as const, marginBottom: 8 };
const chips = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 };
const chip = { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: '#F4F6F9' };
const chipText = { color: C.navy, fontSize: 12 };
const activeChip = { backgroundColor: C.pale };
const activeText = { color: C.blue, fontWeight: '700' as const };
