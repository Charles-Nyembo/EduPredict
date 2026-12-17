import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { Badge, C, Card, Header, Screen, styles as uiStyles } from '@/components/ui';
import { calculerPredictions } from '@/services/prediction';

export default function Historique() {
  const results = calculerPredictions();
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => results.filter(e => `${e.prenom} ${e.nom} ${e.id}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())), [query, results]);
  return <Screen><Header title="Risques" eyebrow="Estimation" /><TextInput accessibilityLabel="Rechercher un étudiant" value={query} onChangeText={setQuery} placeholder="Rechercher" placeholderTextColor={C.muted} style={{ height: 46, backgroundColor: C.white, borderColor: C.line, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, marginBottom: 12, fontSize: 16 }} /><FlatList data={filtered} keyExtractor={e => e.id} contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }} ListHeaderComponent={<Text style={{ color: C.muted, fontSize: 13, marginBottom: 14 }}>Basée sur les notes et présences.</Text>} ListEmptyComponent={<Text style={{ color: C.muted, textAlign: 'center', padding: 24 }}>Aucun résultat.</Text>} renderItem={({ item: e }) => {
    const color = e.probability >= 45 ? C.red : e.probability >= 25 ? C.amber : C.green;
    return <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/predictions/resultat', params: { id: e.id } })} style={({ pressed }) => pressed && uiStyles.pressed}><Card style={{ marginBottom: 10 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ flex: 1, minWidth: 0 }}><Text numberOfLines={1} style={{ color: C.navy, fontWeight: '800' }}>{e.prenom} {e.nom}</Text><Text style={{ color: C.muted, fontSize: 12, lineHeight: 17, marginTop: 3 }}>{e.facteurs.join(' · ')}</Text></View><Badge text={`${e.probability}%`} color={color} /></View><View accessibilityLabel={`Risque estimé : ${e.probability}%`} style={{ height: 7, backgroundColor: '#EEF1F5', borderRadius: 8, overflow: 'hidden' }}><View style={{ width: `${e.probability}%`, height: 7, backgroundColor: color, borderRadius: 8 }} /></View><Text style={{ color: C.muted, fontSize: 12 }}>Moy. {e.moyenne}/20 · Prés. {e.presence}%</Text></Card></Pressable>;
  }} /></Screen>;
}
