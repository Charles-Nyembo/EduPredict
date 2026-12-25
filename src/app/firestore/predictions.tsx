import { useCallback, useState } from 'react';
import { Alert, FlatList, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';

import EstimationIA from '@/components/score-ia';
import { Button, Badge, C, Card, Header, Screen } from '@/components/ui';
import {
  ajouterPrediction, dossiersFirestore, getPredictions, modifierPrediction, supprimerPrediction, type Prediction,
} from '@/db/edupredict_firestore.crud';
import { enregistrerAlerteSiRisqueEleve, synchroniserAlerte } from '@/db/alertes_realtime';
import { estimerRisque } from '@/services/prediction';

type Dossier = Awaited<ReturnType<typeof dossiersFirestore>>[number];

export default function PredictionsFirestore() {
  const [items, setItems] = useState<Prediction[]>([]);
  const [students, setStudents] = useState(new Map<string, Dossier>());
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try {
      const [predictions, dossiers] = await Promise.all([getPredictions(), dossiersFirestore()]);
      setItems(predictions);
      setStudents(new Map(dossiers.map(e => [e.id, e])));
      setError('');
    } catch { setError('Impossible de charger les prédictions Firestore.'); }
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const predict = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const [dossiers, history] = await Promise.all([dossiersFirestore(), getPredictions()]);
      const latest = new Map(history.map(item => [item.etudiantId, item]));
      for (const student of dossiers) {
        const { moyenne, presence } = student.mesures;
        void synchroniserAlerte(student.id, () => enregistrerAlerteSiRisqueEleve(student));
        if (moyenne === null && presence === null) continue;
        const { probability, facteurs, niveau } = estimerRisque(student, moyenne !== null, presence !== null);
        const prior = latest.get(student.id);
        const value = {
          etudiantId: student.id, probabiliteEchec: probability / 100, niveau, facteurs,
          date: new Date().toISOString().slice(0, 10),
        };
        if (prior) await modifierPrediction(prior.id, value);
        else await ajouterPrediction(value);
      }
      await load();
    } catch {
      setError('Calcul impossible. Vérifiez les données et les règles Firestore.');
    } finally { setBusy(false); }
  };

  const remove = (item: Prediction) => Alert.alert('Supprimer la prédiction ?', item.date, [{ text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => { void supprimerPrediction(item.id).then(load).catch(() => setError('Suppression refusée.')); } }]);

  return <Screen>
    <Header title="Prédictions" eyebrow="Firestore" back />
    {!!error && <Text accessibilityRole="alert" style={{ color: C.red }}>{error}</Text>}
    <Button label={busy ? 'Calcul en cours…' : 'Calculer les risques'} disabled={busy} onPress={() => { void predict(); }} />
    <FlatList style={{ marginTop: 12 }} data={items} keyExtractor={item => item.id}
      ListEmptyComponent={<Text style={{ color: C.muted, textAlign: 'center', padding: 20 }}>
        Enregistrez une note ou un appel, puis lancez le calcul.
      </Text>}
      renderItem={({ item }) => {
        const student = students.get(item.etudiantId);
        const color = item.niveau === 'eleve' ? C.red : item.niveau === 'moyen' ? C.amber : C.green;
        return <Card style={{ marginBottom: 10 }}>
          <Text style={{ color: C.navy, fontWeight: '800' }}>{student ? student.prenom + ' ' + student.nom : 'Étudiant'}</Text>
          <Badge text={`Risque pédagogique · ${Math.round(item.probabiliteEchec * 100)} % · ${item.niveau === 'eleve' ? 'élevé' : item.niveau}`} color={color} />
          <Text style={{ color: C.muted }}>{item.facteurs.join(' · ')} · {item.date}</Text>
          {student && <EstimationIA mesures={student.mesures} />}
          <Button secondary label="Supprimer" onPress={() => remove(item)} />
        </Card>;
      }} />
  </Screen>;
}
