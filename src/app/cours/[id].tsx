import { useLocalSearchParams, router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { Badge, Button, C, Card, Header, Screen } from '@/components/ui';
import { cours, etudiants, notes } from '@/db/edupredict.crud';
export default function DetailCours() {
  const { id } = useLocalSearchParams<{ id: string }>(); const course = cours.find(item => item.id === id);
  if (!course) return <Screen><Header title="Cours introuvable" back /><Button label="Retour aux cours" onPress={() => router.replace('/cours' as any)} /></Screen>;
  const recent = notes.filter(item => item.coursId === course.id);
  return <Screen><Header title="Détail du cours" back /><ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
    <Card><Badge text={`${course.credits} crédits`} /><Text style={{ fontSize: 23, fontWeight: '800', color: C.navy, marginTop: 10 }}>{course.nom}</Text><Text style={{ color: C.muted }}>{course.promotion}</Text></Card>
    <Text style={{ fontSize: 16, fontWeight: '800', color: C.navy, marginVertical: 14 }}>Notes récentes · {recent.length}</Text>
    <Card>{recent.length ? recent.map(item => <View key={item.id} style={{ paddingVertical: 10, flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: C.line }}><Text style={{ color: C.navy }}>{etudiants.find(student => student.id === item.etudiantId)?.prenom ?? 'Étudiant'}</Text><Text style={{ color: item.valeur < 10 ? C.red : C.green, fontWeight: '800' }}>{item.valeur}/20</Text></View>) : <Text style={{ color: C.muted }}>Aucune note enregistrée pour ce cours.</Text>}</Card>
  </ScrollView></Screen>;
}
