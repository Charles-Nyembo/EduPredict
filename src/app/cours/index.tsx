import { router, useFocusEffect } from 'expo-router';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useCallback, useState } from 'react';
import FormulaireCours from '@/components/formulaire-cours';
import { Badge, Button, C, Card, Header, Screen, styles as uiStyles } from '@/components/ui';
import { ajouterCours, ajouterPromotion, cours, notes, promotions } from '@/db/edupredict.crud';
function choixPromotions() { return promotions.map(nom => ({ id: nom, nom })); }
export default function Liste() {
  const [query, setQuery] = useState(''); const [formulaire, setFormulaire] = useState(false); const [liste, setListe] = useState(() => [...cours]); const [choix, setChoix] = useState(choixPromotions);
  useFocusEffect(useCallback(() => { setListe([...cours]); setChoix(choixPromotions()); }, []));
  if (formulaire) return <FormulaireCours promotions={choix} annuler={() => setFormulaire(false)} creerPromotion={async (nom, annee) => { const promotion = ajouterPromotion(nom, annee); setChoix(choixPromotions()); return { id: promotion, nom: promotion }; }} enregistrer={async ({ promotionId, ...valeurs }) => { ajouterCours({ ...valeurs, id: 'CRS-' + Date.now(), promotion: choix.find(p => p.id === promotionId)?.nom }); setListe([...cours]); setQuery(''); setFormulaire(false); }} />;
  const filtered = liste.filter(c => [c.nom, c.promotion].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <Screen><Header title="Cours" eyebrow={`${liste.length} cours`} /><View style={{ marginBottom: 12, gap: 8 }}><Button label="+ Ajouter un cours" onPress={() => setFormulaire(true)} /><Button secondary label={`Voir les promotions (${choix.length})`} onPress={() => router.push('/promotions' as any)} /></View>
    <TextInput accessibilityLabel="Rechercher un cours" value={query} onChangeText={setQuery} placeholder="Rechercher un cours" placeholderTextColor={C.muted} style={{ height: 48, backgroundColor: C.white, borderColor: C.line, borderWidth: 1, borderRadius: 13, paddingHorizontal: 14, marginBottom: 12, fontSize: 16 }} />
    <FlatList data={filtered} keyExtractor={course => course.id} contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }} ListEmptyComponent={<Text style={{ color: C.muted, textAlign: 'center', padding: 24 }}>Aucun cours trouvé.</Text>} renderItem={({ item: c }) => { const ns = notes.filter(n => n.coursId === c.id); const avg = ns.length ? (ns.reduce((a, n) => a + n.valeur, 0) / ns.length).toFixed(1) : '—'; return <Pressable accessibilityRole="button" onPress={() => router.push(`/cours/${c.id}` as any)} style={({ pressed }) => pressed && uiStyles.pressed}><Card style={{ marginBottom: 12 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Badge text={`${c.credits} crédits`} /><Badge text={c.promotion ?? ''} color={C.muted} /></View><Text style={{ fontSize: 18, fontWeight: '800', color: C.navy }}>{c.nom}</Text><Text style={{ fontSize: 12, color: C.navy, fontWeight: '700' }}>{avg}/20 · {ns.length} notes</Text></Card></Pressable>; }} />
  </Screen>;
}
