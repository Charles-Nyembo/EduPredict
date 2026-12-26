import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Text } from 'react-native';

import { Button, C, Card, Header, Screen } from '@/components/ui';
import { getPromotions, type Promotion } from '@/db/edupredict.crud';

export default function ListePromotions() {
  const [items, setItems] = useState<Promotion[]>([]);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    try {
      setItems(getPromotions());
      setError('');
    } catch {
      setError('Impossible de charger les promotions locales.');
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return <Screen>
    <Header title="Promotions" eyebrow={`${items.length} disponible${items.length === 1 ? '' : 's'}`} back />
    {error ? <Text accessibilityRole="alert" style={{ color: C.red, marginBottom: 10 }}>{error}</Text> : null}
    <Button label="+ Créer une promotion" onPress={() => router.push('/promotions/formulaire')} />
    <FlatList
      style={{ marginTop: 12 }}
      data={items}
      keyExtractor={item => item.id}
      contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
      ListEmptyComponent={<Text style={{ color: C.muted, textAlign: 'center', padding: 24 }}>Aucune promotion. Créez-en une pour commencer.</Text>}
      renderItem={({ item }) => <Card style={{ marginBottom: 9 }}>
        <Text style={{ color: C.navy, fontSize: 17, fontWeight: '800' }}>{item.nom}</Text>
        <Text style={{ color: C.muted }}>Année académique · {item.annee}</Text>
        <Button secondary label="Ajouter un étudiant" onPress={() => router.push({ pathname: '/etudiants/formulaire', params: { promotion: item.nom } })} />
      </Card>}
    />
  </Screen>;
}
