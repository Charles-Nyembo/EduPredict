import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { Badge, Button, C, Card, Header, Screen } from '@/components/ui';
import { getCours, getEtudiant, getNotesEtudiant } from '@/db/edupredict.crud';
export default function Fiche() {
  const { id } = useLocalSearchParams<{ id: string }>(); const student = getEtudiant(id);
  if (!student) return <Screen><Header title="Étudiant introuvable" back /><Text style={{ color: C.muted }}>Cette fiche n’est plus disponible.</Text></Screen>;
  const studentNotes = getNotesEtudiant(student.id); const riskColor = student.risque === 'Élevé' ? C.red : student.risque === 'Modéré' ? C.amber : C.green;
  return <Screen><Header title="Fiche étudiant" back /><ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
    <View style={{ alignItems: 'flex-end', marginBottom: 10 }}><Button label="Modifier" secondary onPress={() => router.push({ pathname: '/etudiants/formulaire', params: { id: student.id } } as any)} /></View>
    <Card><View style={{ alignItems: 'center', gap: 7, paddingVertical: 8 }}><View style={{ width: 68, height: 68, borderRadius: 22, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 21, color: C.blue, fontWeight: '800' }}>{student.prenom[0]}{student.nom[0]}</Text></View><Text style={{ fontSize: 21, fontWeight: '800', color: C.navy }}>{student.prenom} {student.nom}</Text><Text style={{ color: C.muted }}>{student.matricule} · {student.sexe} · {student.promotion}</Text><Badge text={`Risque ${student.risque.toLowerCase()}`} color={riskColor} /></View></Card>
    <Text style={section}>Indicateurs</Text><View style={{ flexDirection: 'row', gap: 10 }}><Card style={{ flex: 1 }}><Text style={metricLabel}>MOYENNE</Text><Text style={metric}>{student.moyenne} /20</Text></Card><Card style={{ flex: 1 }}><Text style={metricLabel}>PRÉSENCE</Text><Text style={metric}>{student.presence}%</Text></Card></View>
    <Text style={section}>Dernières notes</Text><Card>{studentNotes.length ? studentNotes.map(note => <View key={note.id} style={noteRow}><View style={{ flex: 1 }}><Text style={{ color: C.navy, fontWeight: '700' }}>{getCours(note.coursId)?.nom}</Text><Text style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>{note.type} · {note.date}</Text></View><Text style={{ color: note.valeur < 10 ? C.red : C.green, fontSize: 17, fontWeight: '800' }}>{note.valeur}/20</Text></View>) : <Text style={{ color: C.muted }}>Aucune note pour le moment.</Text>}</Card>
    <View style={{ height: 16 }} /><Button label="Saisir une note" onPress={() => router.push({ pathname: '/notes', params: { etudiantId: student.id } })} />
  </ScrollView></Screen>;
}
const section = { fontSize: 16, fontWeight: '800' as const, color: C.navy, marginVertical: 13 };
const metricLabel = { fontSize: 12, color: C.muted, fontWeight: '700' as const };
const metric = { fontSize: 23, fontWeight: '800' as const, color: C.navy };
const noteRow = { paddingVertical: 11, borderBottomWidth: 1, borderColor: C.line, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, gap: 12 };
