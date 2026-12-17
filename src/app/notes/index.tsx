import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, C, Card, Field, Header, Screen, styles as uiStyles } from '@/components/ui';
import { ajouterNote, cours, etudiants, getEtudiant, notes } from '@/services/donnees';

export default function Saisie() {
  const { etudiantId } = useLocalSearchParams<{ etudiantId?: string }>();
  const [student, setStudent] = useState(etudiantId || '');
  const [course, setCourse] = useState('IA401');
  const [grade, setGrade] = useState('');
  const [kind, setKind] = useState('Examen');
  const [error, setError] = useState('');
  useEffect(() => { if (etudiantId) setStudent(etudiantId); }, [etudiantId]);
  const save = () => {
    const value = Number(grade.replace(',', '.'));
    if (!getEtudiant(student) || !cours.some(c => c.id === course) || !grade.trim() || !Number.isFinite(value) || value < 0 || value > 20) { setError('Étudiant, cours et note (0 à 20) requis.'); return; }
    ajouterNote({ etudiantId: student, coursId: course, valeur: value, date: new Date().toISOString().slice(0, 10), type: kind });
    setGrade('');
    setError('');
    Alert.alert('Enregistrée', `Note de ${getEtudiant(student)?.prenom} ajoutée.`);
  };
  return <Screen><Header title="Nouvelle note" eyebrow="Évaluation" /><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
    {error ? <Text accessibilityRole="alert" style={{ color: C.red, marginBottom: 10 }}>{error}</Text> : null}<Card><Field label="Étudiant · ID" value={student} onChangeText={value => { setStudent(value); setError(''); }} placeholder="ET-2401" autoCapitalize="characters" />
      <View><Text style={label}>Étudiant</Text><View style={chips}>{etudiants.map(e => <Pressable key={e.id} accessibilityRole="button" accessibilityState={{ selected: student === e.id }} onPress={() => setStudent(e.id)} style={({ pressed }) => [chip, student === e.id && selectedChip, pressed && uiStyles.pressed]}><Text style={[chipText, student === e.id && selectedText]}>{e.prenom}</Text></Pressable>)}</View></View>
      <View><Text style={label}>Cours</Text><View style={chips}>{cours.map(c => <Pressable key={c.id} accessibilityRole="button" accessibilityState={{ selected: course === c.id }} onPress={() => setCourse(c.id)} style={({ pressed }) => [chip, course === c.id && selectedChip, pressed && uiStyles.pressed]}><Text style={[chipText, course === c.id && selectedText]}>{c.code}</Text></Pressable>)}</View></View>
      <View><Text style={label}>Type</Text><View style={chips}>{['Examen', 'TP', 'Quiz'].map(t => <Pressable key={t} accessibilityRole="button" accessibilityState={{ selected: kind === t }} onPress={() => setKind(t)} style={({ pressed }) => [chip, kind === t && selectedChip, pressed && uiStyles.pressed]}><Text style={[chipText, kind === t && selectedText]}>{t}</Text></Pressable>)}</View></View>
      <Field label="Note /20" value={grade} onChangeText={value => { setGrade(value); setError(''); }} placeholder="0 à 20" keyboardType="decimal-pad" />
    </Card><View style={{ height: 14 }} /><Button label="Enregistrer" onPress={save} />
    <Text style={section}>Récent</Text><FlatList scrollEnabled={false} data={notes.slice(0, 5)} keyExtractor={n => n.id} renderItem={({ item: n }) => <View style={recentRow}><Text style={{ color: C.navy, flex: 1 }}>{getEtudiant(n.etudiantId)?.prenom} · {cours.find(c => c.id === n.coursId)?.code}</Text><Text style={{ color: n.valeur < 10 ? C.red : C.green, fontWeight: '800' }}>{n.valeur}/20</Text></View>} />
  </ScrollView></Screen>;
}

const label = { fontSize: 13, fontWeight: '700' as const, color: C.navy, marginBottom: 8 };
const section = { fontSize: 16, fontWeight: '800' as const, color: C.navy, marginVertical: 14 };
const chips = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 };
const chip = { backgroundColor: '#F4F6F9', borderWidth: 1, borderColor: C.line, paddingHorizontal: 11, paddingVertical: 9, borderRadius: 10 };
const selectedChip = { backgroundColor: C.pale, borderColor: C.blue };
const chipText = { color: C.navy, fontSize: 13, fontWeight: '600' as const };
const selectedText = { color: C.blue, fontWeight: '700' as const };
const recentRow = { paddingVertical: 12, flexDirection: 'row' as const, justifyContent: 'space-between' as const, borderBottomWidth: 1, borderBottomColor: C.line };
