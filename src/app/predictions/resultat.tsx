import EstimationIA from '@/components/score-ia';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { Badge, Button, C, Card, Header, Screen } from '@/components/ui';
import { getEtudiant } from '@/db/edupredict.crud';
import { calculerPredictions } from '@/services/prediction';

export default function ResultatPrediction() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const result = calculerPredictions().find(item => item.id === id);
  const student = getEtudiant(id);
  if (!result || !student) return <Screen><Header title="Résultat" back /><Text style={{ color: C.muted }}>Résultat introuvable.</Text></Screen>;
  const color = result.probability >= 45 ? C.red : result.probability >= 25 ? C.amber : C.green;
  return <Screen><Header title="Résultat" back /><ScrollView contentContainerStyle={{ paddingBottom: 30 }}><Card><Text style={eyebrow}>ÉTUDIANT</Text><Text style={name}>{student.prenom} {student.nom}</Text><Text style={sub}>{student.id} · {student.promotion}</Text></Card><Text style={section}>Risque pédagogique</Text><Card><View style={riskRow}><Text style={score}>{result.probability}%</Text><Badge text={result.probability >= 45 ? 'Élevé' : result.probability >= 25 ? 'Modéré' : 'Faible'} color={color} /></View><View style={track}><View style={{ width: `${result.probability}%`, height: 8, borderRadius: 8, backgroundColor: color }} /></View><Text style={sub}>Estimation indicative à partir des données disponibles.</Text></Card><Text style={section}>Modèle IA</Text>
    <Card><EstimationIA key={student.id} mesures={result.mesures} /></Card>
    <Text style={section}>Indicateurs</Text><View style={metrics}><Card style={{ flex: 1 }}><Text style={eyebrow}>MOYENNE</Text><Text style={metric}>{result.mesures.moyenne === null ? '—' : `${student.moyenne}/20`}</Text></Card><Card style={{ flex: 1 }}><Text style={eyebrow}>PRÉSENCE</Text><Text style={metric}>{result.mesures.presence === null ? '—' : `${student.presence}%`}</Text></Card></View><Text style={section}>Facteurs</Text><Card>{result.facteurs.map(facteur => <Text key={facteur} style={factor}>•  {facteur}</Text>)}</Card><View style={{ height: 14 }} /><Button label="Voir la fiche" onPress={() => router.push(`/etudiants/${student.id}` as any)} /></ScrollView></Screen>;
}

const eyebrow = { color: C.muted, fontSize: 11, fontWeight: '700' as const };
const name = { color: C.navy, fontSize: 20, fontWeight: '800' as const, marginTop: 5 };
const sub = { color: C.muted, fontSize: 13, marginTop: 4 };
const section = { color: C.navy, fontSize: 16, fontWeight: '800' as const, marginTop: 18, marginBottom: 10 };
const riskRow = { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const };
const score = { color: C.navy, fontSize: 34, fontWeight: '800' as const };
const track = { height: 8, backgroundColor: '#EEF1F5', borderRadius: 8, overflow: 'hidden' as const };
const metrics = { flexDirection: 'row' as const, gap: 10 };
const metric = { color: C.navy, fontSize: 21, fontWeight: '800' as const, marginTop: 5 };
const factor = { color: C.navy, fontSize: 14, lineHeight: 22 };
