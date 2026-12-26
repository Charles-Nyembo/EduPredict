import { useCallback, useState } from 'react';
import { Alert, FlatList, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Button, C, Card, Field, Header, Screen } from '@/components/ui';
import { ajouterPromotion, getPromotions, modifierPromotion, supprimerPromotion, type Promotion } from '@/db/edupredict_firestore.crud';
export default function PromotionsFirestore() {
  const [items, setItems] = useState<Promotion[]>([]); const [nom, setNom] = useState(''); const [annee, setAnnee] = useState(String(new Date().getFullYear())); const [editing, setEditing] = useState<string | null>(null); const [error, setError] = useState('');
  const load = useCallback(async () => { try { setItems(await getPromotions()); setError(''); } catch { setError('Impossible de charger les promotions Firestore.'); } }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const reset = () => { setNom(''); setAnnee(String(new Date().getFullYear())); setEditing(null); };
  const save = async () => { if (!nom.trim() || !annee.trim()) { setError('Indiquez le nom et l’année académique.'); return; } try { if (editing) await modifierPromotion(editing, { nom: nom.trim(), annee: annee.trim() }); else await ajouterPromotion({ nom: nom.trim(), annee: annee.trim() }); reset(); setError(''); await load(); } catch { setError('Enregistrement impossible. Vérifiez le nom et les règles Firestore.'); } };
  const remove = (item: Promotion) => Alert.alert('Supprimer la promotion ?', item.nom, [{ text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => { void supprimerPromotion(item.id).then(load).catch(() => setError('Suppression refusée.')); } }]);
  return <Screen><Header title="Promotions" eyebrow="Firestore" back />{!!error && <Text accessibilityRole="alert" style={{ color: C.red, marginBottom: 10 }}>{error}</Text>}
    <Card style={{ width: '100%', maxWidth: 720, alignSelf: 'center' }}><Field label="Nom de la promotion" value={nom} onChangeText={setNom} placeholder="Ex. BAC4 IA" autoCapitalize="words" /><Field label="Année académique" value={annee} onChangeText={setAnnee} placeholder="2026-2027" /><Button label={editing ? 'Enregistrer les changements' : 'Créer la promotion'} onPress={() => { void save(); }} />{editing && <Button secondary label="Annuler la modification" onPress={reset} />}</Card>
    <FlatList style={{ marginTop: 12 }} data={items} keyExtractor={item => item.id} ListEmptyComponent={<Text style={{ color: C.muted, textAlign: 'center', padding: 20 }}>Aucune promotion.</Text>} renderItem={({ item }) => <Card style={{ width: '100%', maxWidth: 720, alignSelf: 'center', marginBottom: 9 }}><Text style={{ color: C.navy, fontWeight: '800' }}>{item.nom}</Text><Text style={{ color: C.muted }}>{item.annee}</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><View style={{ flex: 1, minWidth: 140 }}><Button secondary label="Modifier" onPress={() => { setEditing(item.id); setNom(item.nom); setAnnee(item.annee); }} /></View><View style={{ flex: 1, minWidth: 140 }}><Button label="Supprimer" onPress={() => remove(item)} /></View></View></Card>} />
  </Screen>;
}
