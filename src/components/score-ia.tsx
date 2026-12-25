import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { Button, C } from '@/components/ui';
import { predireIA, type ScoreIA } from '@/services/ia';
import type { Indicateurs } from '@/services/indicateurs';

export default function EstimationIA({ mesures }: { mesures: Indicateurs }) {
  return <CalculIA key={`${mesures.moyenne}-${mesures.presence}`} mesures={mesures} />;
}

function CalculIA({ mesures }: { mesures: Indicateurs }) {
  const [score, setScore] = useState<ScoreIA>();
  const [erreur, setErreur] = useState('');
  const [attente, setAttente] = useState(false);
  const requete = useRef<AbortController | null>(null);
  useEffect(() => () => { requete.current?.abort(); requete.current = null; }, []);

  async function calculer() {
    if (requete.current) return;
    const controle = new AbortController();
    requete.current = controle;
    const delai = setTimeout(() => controle.abort(), 10000);
    setAttente(true);
    setErreur('');
    try {
      const resultat = await predireIA(mesures, controle.signal);
      if (requete.current === controle) setScore(resultat);
    } catch {
      if (requete.current === controle) {
        setScore(undefined);
        setErreur('Score indisponible. Vérifiez le serveur FastAPI et son adresse. Les alertes restent indépendantes.');
      }
    } finally {
      clearTimeout(delai);
      if (requete.current === controle) {
        requete.current = null;
        setAttente(false);
      }
    }
  }

  if (mesures.moyenne === null && mesures.presence === null) {
    return <Text style={{ color: C.muted }}>Ajoutez une note ou un appel pour essayer l’IA.</Text>;
  }

  return <View style={{ gap: 8 }}>
    <Button secondary disabled={attente} label={attente ? 'Calcul en cours…' : score ? 'Recalculer le score IA' : 'Essayer la prédiction IA'}
      onPress={() => { void calculer(); }} />
    {!!erreur && <Text accessibilityRole="alert" style={{ color: C.red }}>{erreur}</Text>}
    {score && <View accessibilityLiveRegion="polite" style={{ backgroundColor: C.pale, padding: 12, borderRadius: 12, gap: 6 }}>
      <Text style={{ color: C.navy, fontWeight: '700' }}>{score.modele} · Expérimental</Text>
      <Text style={{ color: C.navy }}>Réussite {(100 * score.probabilite_reussite).toFixed(1)} % · Échec {(100 * score.probabilite_echec).toFixed(1)} %</Text>
      <Text style={{ color: C.amber }}>{!score.signal_confirme && 'Fiabilité non démontrée. '}Ce score ne déclenche aucune alerte.</Text>
    </View>}
  </View>;
}
