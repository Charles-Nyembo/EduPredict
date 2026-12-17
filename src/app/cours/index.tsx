import { router } from 'expo-router';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useMemo, useState } from 'react';
import { Badge, C, Card, Header, Screen, styles as uiStyles } from '@/components/ui';
import { cours, notes } from '@/services/donnees';

export default function Liste() {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => cours.filter(c => `${c.nom} ${c.code} ${c.enseignant}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())), [query]);
  return <Screen><Header title="Cours" eyebrow={`${cours.length} enseignements`} /><TextInput accessibilityLabel="Rechercher un cours" value={query} onChangeText={setQuery} placeholder="Rechercher un cours" placeholderTextColor={C.muted} style={{ height: 48, backgroundColor: C.white, borderColor: C.line, borderWidth: 1, borderRadius: 13, paddingHorizontal: 14, marginBottom: 12, fontSize: 16 }} /><FlatList data={filtered} keyExtractor={course => course.id} contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }} ListEmptyComponent={<Text style={{ color: C.muted, textAlign: 'center', padding: 24 }}>Aucun cours trouvé.</Text>} renderItem={({ item: c }) => { const ns = notes.filter(n => n.coursId === c.id); const avg = ns.length ? (ns.reduce((a, n) => a + n.valeur, 0) / ns.length).toFixed(1) : '—'; return <Pressable accessibilityRole="button" onPress={() => router.push(`/cours/${c.id}` as any)} style={({ pressed }) => pressed && uiStyles.pressed}><Card style={{ marginBottom: 12 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}><Badge text={c.code} /><Badge text={`Coef. ${c.coefficient}`} color={C.muted} /></View><Text style={{ fontSize: 18, fontWeight: '800', color: C.navy }}>{c.nom}</Text><Text style={{ fontSize: 14, color: C.muted }}>{c.enseignant}</Text><View style={{ height: 1, backgroundColor: C.line }} /><View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}><Text style={{ fontSize: 12, color: C.muted }}>{c.salle} · {c.horaire}</Text><Text style={{ fontSize: 12, color: C.navy, fontWeight: '700' }}>{avg}/20 · {ns.length}</Text></View></Card></Pressable>; }} /></Screen>;
}


