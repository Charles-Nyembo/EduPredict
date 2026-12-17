import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { C, Card, Header, Screen } from '@/components/ui';
import { cours, etudiants, getCours, notes } from '@/services/donnees';

export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = getCours(id);
  if (!c) return <Screen><Header title="Cours introuvable" back /><Text style={{ color: C.muted }}>Ce cours n’est plus disponible.</Text></Screen>;
  const courseNotes = notes.filter(n => n.coursId === c.id);
  return <Screen><Header title="Détail du cours" back /><ScrollView contentContainerStyle={{ paddingBottom: 24 }}><Card><Text style={{ color: C.blue, fontWeight: '700' }}>{c.code} · Coefficient {c.coefficient}</Text><Text style={{ fontSize: 23, fontWeight: '800', color: C.navy, lineHeight: 29 }}>{c.nom}</Text><Text style={{ color: C.muted, fontSize: 14 }}>{c.enseignant}</Text><Text style={{ color: C.muted, fontSize: 14 }}>{c.salle} · {c.horaire}</Text></Card><Text style={{ fontSize: 16, fontWeight: '800', color: C.navy, marginVertical: 14 }}>Notes récentes · {courseNotes.length}</Text><Card>{courseNotes.length ? courseNotes.map(n => <View key={n.id} style={row}><View style={{ flex: 1, minWidth: 0 }}><Text numberOfLines={1} style={{ color: C.navy, fontWeight: '600' }}>{etudiants.find(e => e.id === n.etudiantId)?.prenom} {etudiants.find(e => e.id === n.etudiantId)?.nom}</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 3 }}>{n.type} · {n.date}</Text></View><Text style={{ fontWeight: '800', color: n.valeur < 10 ? C.red : C.green }}>{n.valeur}/20</Text></View>) : <Text style={{ color: C.muted }}>Aucune note enregistrée pour ce cours.</Text>}</Card></ScrollView></Screen>;
}

const row = { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderColor: C.line };
