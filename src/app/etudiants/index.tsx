import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { Badge, Button, C, Card, Header, Row, Screen, styles as uiStyles } from '@/components/ui';
import { etudiants, promotions } from '@/db/edupredict.crud';

export default function Liste() {
  const [query, setQuery] = useState('');
  const [promo, setPromo] = useState('Toutes');
  const filtres = ['Toutes', ...promotions];
  const shown = useMemo(() => etudiants.filter(e => (promo === 'Toutes' || e.promotion === promo) && `${e.prenom} ${e.nom} ${e.id}`.toLowerCase().includes(query.toLowerCase())), [query, promo]);
  return <Screen><Header title="Étudiants" eyebrow={`${etudiants.length} inscrits`} /><Button label={`Voir les promotions (${promotions.length})`} secondary onPress={() => router.push('/promotions' as any)} /><View style={{ height: 8 }} /><Button label="Ajouter un étudiant" onPress={() => router.push('/etudiants/formulaire' as any)} />
    <TextInput accessibilityLabel="Rechercher" value={query} onChangeText={setQuery} placeholder="Rechercher un étudiant" placeholderTextColor={C.muted} style={{ height: 48, backgroundColor: C.white, borderColor: C.line, borderWidth: 1, borderRadius: 13, paddingHorizontal: 14, marginVertical: 12, fontSize: 16 }} />
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>{filtres.map(p => { const active = promo === p; return <Pressable key={p} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => setPromo(p)} style={({ pressed }) => [{ minHeight: 40, justifyContent: 'center', backgroundColor: active ? C.navy : C.white, borderWidth: 1, borderColor: active ? C.navy : C.line, paddingHorizontal: 13, borderRadius: 12 }, pressed && uiStyles.pressed]}><Text style={{ color: active ? C.white : C.navy, fontSize: 12, fontWeight: '700' }}>{p}</Text></Pressable>; })}</View>
    <FlatList data={shown} keyExtractor={e => e.id} contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }} ListEmptyComponent={<Text style={{ color: C.muted, textAlign: 'center', padding: 24 }}>Aucun résultat.</Text>} renderItem={({ item: e }) => <Pressable accessibilityRole="button" onPress={() => router.push(`/etudiants/${e.id}` as any)} style={({ pressed }) => pressed && uiStyles.pressed}><Card style={{ marginBottom: 10 }}><Row><View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.blue, fontWeight: '800' }}>{e.prenom[0]}{e.nom[0]}</Text></View><View style={{ flex: 1, minWidth: 0 }}><Text numberOfLines={1} style={{ fontWeight: '800', color: C.navy }}>{e.prenom} {e.nom}</Text><Text numberOfLines={1} style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{e.id} · {e.promotion}</Text></View><Badge text={e.risque} color={e.risque === 'Élevé' ? C.red : e.risque === 'Modéré' ? C.amber : C.green} /></Row><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ fontSize: 12, color: C.muted }}>Moy. <Text style={{ color: C.navy, fontWeight: '700' }}>{e.moyenne}/20</Text></Text><Text style={{ fontSize: 12, color: C.muted }}>Prés. <Text style={{ color: C.navy, fontWeight: '700' }}>{e.presence}%</Text></Text></View></Card></Pressable>} />
  </Screen>;
}


