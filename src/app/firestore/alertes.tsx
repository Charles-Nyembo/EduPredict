import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { FlatList, Text, View } from 'react-native';

import { Button, C, Card, Header, Screen } from '@/components/ui';
import {
  alertesTempsReelActivees, cloturerAlerte, ecouterAlertes, ecouterConnexion,
  enregistrerAlerteSiRisqueEleve, nombreErreurs, suivreErreurs, synchroniserAlerte, type AlerteRisque,
} from '@/db/alertes_realtime';
import { etudiants } from '@/db/edupredict.crud';
import { dossiersFirestore } from '@/db/edupredict_firestore.crud';

export default function AlertesFirestore() {
  const [items, setItems] = useState<AlerteRisque[]>([]);
  const [erreur, setErreur] = useState('');
  const [connecte, setConnecte] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [revision, setRevision] = useState(0);
  const [occupe, setOccupe] = useState(false);
  const echecs = useSyncExternalStore(suivreErreurs, nombreErreurs, () => 0);

  useEffect(() => {
    const connexion = ecouterConnexion(setConnecte);
    const ecoute = ecouterAlertes(liste => {
      setItems(liste);
      setChargement(false);
    }, () => {
      setChargement(false);
      setErreur('Lecture refusée. Vérifiez la connexion du compte et les règles de /alertes dans Realtime Database.');
    });
    return () => { connexion?.(); ecoute?.(); };
  }, [revision]);

  const actualiser = useCallback(async () => {
    if (occupe) return;
    setOccupe(true);
    setErreur('');
    setRevision(n => n + 1);
    try {
      // Après un transfert, le dossier Firestore fait foi pour un identifiant commun.
      const dossiers = new Map(etudiants.map(e => [e.id, e]));
      for (const e of await dossiersFirestore()) {
        dossiers.set(e.id, { ...e, promotion: e.promotion ?? '' });
      }
      await Promise.all(Array.from(dossiers.values(), e =>
        synchroniserAlerte(e.id, () => enregistrerAlerteSiRisqueEleve(e))));
    } catch { setErreur('Impossible de relire les dossiers Firestore. Vérifiez les droits de lecture.'); }
    finally { setOccupe(false); }
  }, [occupe]);

  const cloturer = async (id: string) => {
    setErreur('');
    try { await cloturerAlerte(id); }
    catch { setErreur('Clôture impossible. Vérifiez les règles de la Realtime Database.'); }
  };

  return <Screen>
    <Header title="Alertes de risque" eyebrow="Realtime Database" back />
    <FlatList data={items} keyExtractor={item => item.id}
      ListHeaderComponent={<View style={{ gap: 10, marginBottom: 14 }}>
        <Text style={{ color: connecte ? C.green : C.amber, fontWeight: '700' }}>
          {!alertesTempsReelActivees ? 'Realtime Database non configurée' : connecte ? 'Connecté en temps réel' : 'En attente de connexion à Firebase…'}
        </Text>
        <Text style={{ color: C.navy, lineHeight: 20 }}>
          Une alerte apparaît quand la moyenne est inférieure à 10/20 et la présence inférieure à 70 %. Une clôture reste valable jusqu’à la fin de cet épisode.
        </Text>
        {!!erreur && <Text accessibilityRole="alert" style={{ color: C.red }}>{erreur}</Text>}
        {echecs > 0 && <Text accessibilityRole="alert" style={{ color: C.red }}>
          {echecs} synchronisation(s) en échec. Vérifiez les règles de /alertes et relancez la synchronisation.
        </Text>}
        <Button secondary disabled={occupe || !connecte} label={occupe ? 'Synchronisation…' : 'Synchroniser les alertes'}
          onPress={() => { void actualiser(); }} />
      </View>}
      ListEmptyComponent={connecte && !chargement && !erreur && !echecs ?
        <Text style={{ color: C.muted, textAlign: 'center', padding: 20 }}>Aucune alerte active.</Text> : undefined}
      renderItem={({ item }) => <Card style={{ marginBottom: 10 }}>
        <Text style={{ color: C.red, fontWeight: '800' }}>Risque élevé · {item.prenom} {item.nom}</Text>
        <Text style={{ color: C.navy }}>Moyenne {Number(item.moyenne.toFixed(1))}/20 · Présence {Math.round(item.presence)} %</Text>
        <Text style={{ color: C.muted }}>{new Date(item.date).toLocaleString('fr-FR')}</Text>
        <Button label="Clôturer l’alerte" disabled={!connecte} onPress={() => { void cloturer(item.id); }} />
      </Card>} />
  </Screen>;
}
