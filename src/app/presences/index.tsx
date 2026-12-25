import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { Badge, Button, C, Card, Header, Screen, styles as uiStyles } from '@/components/ui';
import { cours, etudiants, enregistrerPresence, presences, type Presence } from '@/db/edupredict.crud';

type Statut = Presence['statut'];
export default function Appel() {
  const [statuses, setStatuses] = useState<Record<string, Statut>>(() => Object.fromEntries(presences.filter(p => p.date === new Date().toISOString().slice(0, 10)).map(p => [p.etudiantId, p.statut])));
  const [course, setCourse] = useState(cours[0]?.id ?? '');
  const [query, setQuery] = useState('');
  const filteredStudents = useMemo(() => etudiants.filter(e => `${e.prenom} ${e.nom} ${e.id}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())), [query]);
  const toggle = (id: string, status: Statut) => setStatuses(old => ({ ...old, [id]: status }));
  const save = () => {
    etudiants.forEach(e => { if (statuses[e.id]) enregistrerPresence({ etudiantId: e.id, coursId: course, date: new Date().toISOString().slice(0, 10), statut: statuses[e.id] }); });
    Alert.alert('Appel enregistré', 'Présences enregistrées.');
  };
  return <Screen><Header title="Appel du jour" eyebrow={new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())} />
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>{cours.map(c => { const selected = course === c.id; return <Pressable key={c.id} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setCourse(c.id)} style={({ pressed }) => [{ height: 40, flexShrink: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? C.navy : C.white, borderWidth: 1, borderColor: selected ? C.navy : C.line, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 12 }, pressed && uiStyles.pressed]}><Text style={{ color: selected ? C.white : C.navy, fontSize: 13, fontWeight: '700', lineHeight: 18 }}>{c.nom}</Text></Pressable>; })}</View>
    <TextInput accessibilityLabel="Rechercher un étudiant" value={query} onChangeText={setQuery} placeholder="Rechercher" placeholderTextColor={C.muted} style={{ height: 46, backgroundColor: C.white, borderColor: C.line, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, marginBottom: 12, fontSize: 16 }} />
    <FlatList data={filteredStudents} keyExtractor={e => e.id} contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }} ListHeaderComponent={<Card style={{ marginBottom: 12 }}><Text style={{ color: C.muted, fontSize: 12, fontWeight: '700' }}>{filteredStudents.length} étudiants · {cours.find(c => c.id === course)?.nom}</Text></Card>} ListEmptyComponent={<Text style={{ color: C.muted, textAlign: 'center', padding: 24 }}>Aucun résultat.</Text>} renderItem={({ item: e }) => <Card style={{ marginBottom: 10 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><Text style={{ fontWeight: '700', color: C.navy, flex: 1 }}>{e.prenom} {e.nom}</Text><Badge text={e.id} color={C.muted} /></View><View style={{ flexDirection: 'row', gap: 7 }}>{(['Présent', 'Retard', 'Absent'] as const).map(s => { const active = statuses[e.id] === s; const color = s === 'Présent' ? C.green : s === 'Absent' ? C.red : C.amber; return <Pressable key={s} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => toggle(e.id, s)} style={({ pressed }) => [{ flex: 1, minHeight: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 10, borderWidth: 1, borderColor: active ? color : C.line, backgroundColor: active ? `${color}18` : '#F8F9FB' }, pressed && uiStyles.pressed]}><Text style={{ color: active ? color : C.muted, fontSize: 12, fontWeight: '700' }}>{s}</Text></Pressable>; })}</View></Card>} ListFooterComponent={<Button label="Enregistrer" onPress={save} />} />
  </Screen>;
}


