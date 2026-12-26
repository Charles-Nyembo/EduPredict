import { useCallback, useState } from 'react';
import { Alert, FlatList, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import FormulaireCours from '@/components/formulaire-cours';
import { Button, C, Card, Header, Screen } from '@/components/ui';
import { ajouterCours, ajouterPromotion, getCours, getPromotions, modifierCours, supprimerCours, type Cours, type Promotion } from '@/db/edupredict_firestore.crud';

export default function CoursFirestore() {
  const [items, setItems] = useState<Cours[]>([]);
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [formulaire, setFormulaire] = useState<Cours | 'ajout' | null>(null);
  const [chargement, setChargement] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setChargement(true);
    try {
      const [courses, promotions] = await Promise.all([getCours(), getPromotions()]);
      setItems(courses);
      setPromos(promotions);
      setError('');
    } catch {
      setError('Impossible de charger les cours Firestore.');
    } finally {
      setChargement(false);
    }
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const remove = (item: Cours) => Alert.alert('Supprimer le cours ?', item.nom, [{ text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => { void supprimerCours(item.id).then(load).catch(() => setError('Suppression refusée.')); } }]);

  if (formulaire) return <FormulaireCours
    cours={formulaire === 'ajout' ? undefined : formulaire}
    promotions={promos}
    annuler={() => setFormulaire(null)}
    creerPromotion={async (nom, annee) => {
      const promotion = await ajouterPromotion({ nom, annee });
      setPromos(prev => [...prev, promotion]);
      return promotion;
    }}
    enregistrer={async valeurs => {
      if (formulaire === 'ajout') await ajouterCours(valeurs);
      else await modifierCours(formulaire.id, valeurs);
      setFormulaire(null);
      await load();
    }}
  />;

  return <Screen>
    <Header title="Cours" eyebrow="Firestore" back />
    {error ? <Text accessibilityRole="alert" style={{ color: C.red, marginBottom: 10 }}>{error}</Text> : null}
    <Button disabled={chargement} label={chargement ? 'Chargement…' : '+ Ajouter un cours'} onPress={() => setFormulaire('ajout')} />
    <FlatList style={{ marginTop: 12 }} data={items} keyExtractor={item => item.id} ListEmptyComponent={<Text style={{ color: C.muted, textAlign: 'center', padding: 20 }}>Aucun cours.</Text>} renderItem={({ item }) => <Card style={{ marginBottom: 8 }}><Text style={{ color: C.navy, fontWeight: '800' }}>{item.nom} · {item.credits} crédits</Text><Text style={{ color: C.muted }}>{[promos.find(p => p.id === item.promotionId)?.nom].filter(Boolean).join(' · ')}</Text><View style={{ flexDirection: 'row', gap: 8 }}><View style={{ flex: 1 }}><Button secondary label="Modifier" onPress={() => { setFormulaire(item); }} /></View><View style={{ flex: 1 }}><Button label="Supprimer" onPress={() => remove(item)} /></View></View></Card>} /></Screen>;
}





