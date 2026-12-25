import { useCallback, useState } from 'react';
import { Alert, FlatList, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { Button, C, Card, Header, Screen } from '@/components/ui';
import { enregistrerPresence, getCours, getEtudiants, getPresences, supprimerPresence, type Cours, type Etudiant, type Presence } from '@/db/edupredict_firestore.crud';

export default function PresencesFirestore() {
  const [items, setItems] = useState<Presence[]>([]); const [students, setStudents] = useState<Etudiant[]>([]); const [courses, setCourses] = useState<Cours[]>([]); const [courseId, setCourseId] = useState(''); const [status, setStatus] = useState<Record<string, Presence['statut']>>({}); const [error, setError] = useState('');
  const today = new Date().toISOString().slice(0, 10);
  const load = useCallback(async () => { try { const [presences, students, courses] = await Promise.all([getPresences(), getEtudiants(), getCours()]); setItems(presences); setStudents(students); setCourses(courses); setCourseId(id => id || courses[0]?.id || ''); setStatus({}); setError(''); } catch { setError('Impossible de charger les présences Firestore.'); } }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const promotionId = courses.find(course => course.id === courseId)?.promotionId;
  const inscrits = students.filter(student => student.promotionId === promotionId);
  const recorded = Object.fromEntries(items.filter(item => item.date === today && item.coursId === courseId)
    .map(item => [item.etudiantId, item.statut]));
  const save = async () => { if (!courseId) { setError('Créez d’abord un cours.'); return; } try { await Promise.all(Object.entries(status).map(([etudiantId, statut]) => enregistrerPresence({ etudiantId, coursId: courseId, date: today, statut }))); await load(); } catch { setError('Enregistrement impossible. Vérifiez les règles Firestore.'); } };
  const remove = (item: Presence) => Alert.alert('Supprimer cette présence ?', item.date, [{ text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => { void supprimerPresence(item.id).then(load).catch(() => setError('Suppression refusée.')); } }]);
  return <Screen><Header title="Présences" eyebrow="Firestore" back />{error ? <Text style={{ color: C.red, marginBottom: 10 }}>{error}</Text> : null}<FlatList keyboardShouldPersistTaps="handled" ListHeaderComponent={<Card><Text style={{ color: C.navy, fontWeight: '700' }}>Cours : {courses.find(item => item.id === courseId)?.nom ?? 'Aucun cours'}</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{courses.map(item => <Button key={item.id} secondary label={item.nom} onPress={() => { setStatus({}); setCourseId(item.id); }} />)}</View>{inscrits.map(student => <View key={student.id} style={{ gap: 6, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.line }}><Text style={{ color: C.navy, fontWeight: '700' }}>{student.prenom} {student.nom}</Text><View style={{ flexDirection: 'row', gap: 6 }}>{(['Présent', 'Retard', 'Absent'] as const).map(value => <View key={value} style={{ flex: 1 }}><Button secondary={(status[student.id] ?? recorded[student.id]) !== value} label={value} onPress={() => setStatus(old => ({ ...old, [student.id]: value }))} /></View>)}</View></View>)}<Button label="Enregistrer l’appel" onPress={() => { void save(); }} /></Card>} style={{ marginTop: 12 }} data={items.filter(item => item.coursId === courseId)} keyExtractor={item => item.id} ListEmptyComponent={<Text style={{ color: C.muted, textAlign: 'center', padding: 20 }}>Aucune présence.</Text>} renderItem={({ item }) => <Card style={{ marginBottom: 8 }}><Text style={{ color: C.navy, fontWeight: '700' }}>{students.find(student => student.id === item.etudiantId)?.prenom ?? 'Étudiant'} · {courses.find(course => course.id === item.coursId)?.nom ?? 'Cours'}</Text><Text style={{ color: C.muted }}>{item.date} · {item.statut}</Text><Button label="Supprimer" onPress={() => remove(item)} /></Card>} /></Screen>;
}



