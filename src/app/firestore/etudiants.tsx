import { useCallback, useState } from 'react';
import { Alert, FlatList, Text, View } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { Button, C, Card, Field, Header, Screen } from '@/components/ui';
import { ajouterEtudiant, getEtudiants, getPromotions, modifierEtudiant, supprimerEtudiant, type Etudiant, type Promotion } from '@/db/edupredict_firestore.crud';

export default function EtudiantsFirestore() {
  const [items, setItems] = useState<Etudiant[]>([]); const [promos, setPromos] = useState<Promotion[]>([]);
  const [matricule, setMatricule] = useState(''); const [prenom, setPrenom] = useState(''); const [nom, setNom] = useState('');
  const [sexe, setSexe] = useState<'M' | 'F'>('M'); const [promotionId, setPromotionId] = useState(''); const [editing, setEditing] = useState<string | null>(null); const [error, setError] = useState('');
  const load = useCallback(async () => { try { const [students, promotions] = await Promise.all([getEtudiants(), getPromotions()]); setItems(students.map(student => ({ ...student, promotion: promotions.find(p => p.id === student.promotionId)?.nom ?? 'Promotion inconnue' }))); setPromos(promotions); setPromotionId(current => current || promotions[0]?.id || ''); setError(''); } catch { setError('Impossible de charger les étudiants. Vérifiez Firebase et les règles Firestore.'); } }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const reset = () => { setMatricule(''); setPrenom(''); setNom(''); setSexe('M'); setEditing(null); };
  const save = async () => { if (!matricule.trim() || !prenom.trim() || !nom.trim() || !promos.some(p => p.id === promotionId)) { setError('Matricule, nom, prénom, sexe et promotion sont obligatoires.'); return; }
    try { const data = { matricule: matricule.trim(), prenom: prenom.trim(), nom: nom.trim(), sexe, promotionId }; if (editing) await modifierEtudiant(editing, data); else await ajouterEtudiant(data); reset(); setError(''); await load(); }
    catch { setError('Enregistrement impossible. Vérifiez les règles Firestore.'); }
  };
  const remove = (item: Etudiant) => Alert.alert('Supprimer l’étudiant ?', `${item.prenom} ${item.nom}`, [{ text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => { void supprimerEtudiant(item.id).then(load).catch(() => setError('Suppression refusée.')); } }]);
  return <Screen><Header title="Étudiants" eyebrow="Firestore" back />{!!error && <Text accessibilityRole="alert" style={{ color: C.red, marginBottom: 10 }}>{error}</Text>}
    {!promos.length ? <Card><Text style={{ color: C.navy, marginBottom: 10 }}>Créez d’abord une promotion pour ajouter un étudiant.</Text><Button label="Ouvrir les promotions" onPress={() => router.push('/firestore/promotions' as any)} /></Card> : <Card style={{ width: '100%', maxWidth: 720, alignSelf: 'center' }}>
      <Field label="Matricule" value={matricule} onChangeText={setMatricule} placeholder="IA-2026-001" autoCapitalize="characters" /><Field label="Prénom" value={prenom} onChangeText={setPrenom} placeholder="Prénom" autoCapitalize="words" /><Field label="Nom" value={nom} onChangeText={setNom} placeholder="Nom" autoCapitalize="words" />
      <Text style={{ color: C.navy, fontWeight: '700' }}>Sexe</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><Button secondary={sexe !== 'M'} label="M" onPress={() => setSexe('M')} /><Button secondary={sexe !== 'F'} label="F" onPress={() => setSexe('F')} /></View>
      <Text style={{ color: C.navy, fontWeight: '700' }}>Promotion : {promos.find(item => item.id === promotionId)?.nom ?? 'Sélectionnez une promotion'}</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>{promos.map(item => <Button key={item.id} secondary={item.id !== promotionId} label={item.nom} onPress={() => setPromotionId(item.id)} />)}</View>
      <Button label={editing ? 'Enregistrer' : 'Ajouter'} onPress={() => { void save(); }} />{editing && <Button secondary label="Annuler" onPress={reset} />}
    </Card>}
    <FlatList style={{ marginTop: 12 }} data={items} keyExtractor={item => item.id} ListEmptyComponent={<Text style={{ color: C.muted, textAlign: 'center', padding: 20 }}>Aucun étudiant.</Text>} renderItem={({ item }) => <Card style={{ width: '100%', maxWidth: 720, alignSelf: 'center', marginBottom: 9 }}><Text style={{ color: C.navy, fontWeight: '800' }}>{item.prenom} {item.nom}</Text><Text style={{ color: C.muted }}>{item.matricule} · {item.sexe} · {item.promotion}</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><View style={{ flex: 1, minWidth: 120 }}><Button secondary label="Modifier" onPress={() => { setEditing(item.id); setMatricule(item.matricule); setPrenom(item.prenom); setNom(item.nom); setSexe(item.sexe); setPromotionId(item.promotionId); }} /></View><View style={{ flex: 1, minWidth: 120 }}><Button label="Supprimer" onPress={() => remove(item)} /></View></View></Card>} />
  </Screen>;
}
