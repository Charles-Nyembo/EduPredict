import { Deconnexion, useEnseignant } from '@/components/session';
import { router, useIsFocused } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Badge, C, Card, Header, Label, Screen, styles as uiStyles } from '@/components/ui';
import { etudiants, notes } from '@/db/edupredict.crud';

const raccourcis = [['Étudiants', '◉', '/etudiants'], ['Cours', '▤', '/cours'], ['Notes', '＋', '/notes'], ['Appel', '✓', '/presences'], ['Risques', '⌁', '/predictions'], ['Firebase', '☁', '/firestore']] as const;

export default function Home() {
  const { profil } = useEnseignant();
  useIsFocused();
  const moyenne = notes.length ? (notes.reduce((somme, note) => somme + note.valeur, 0) / notes.length).toFixed(1) : '—';
  const aSuivre = etudiants.filter(e => e.risque === 'Élevé');
  return <Screen><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
    <Header eyebrow={new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())} title={`Bonjour, ${profil.prenom}`} />
    <Card style={{ backgroundColor: C.navy, borderColor: C.navy, padding: 20 }}>
      <Text style={{ fontSize: 12, color: '#D2DCE8', fontWeight: '700' }}>TABLEAU DE BORD</Text>
      <Text style={{ fontSize: 25, fontWeight: '800', color: 'white', marginTop: 8, lineHeight: 31 }}>Suivi des étudiants</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 18 }}>{[['Étudiants', `${etudiants.length}`], ['Moyenne', notes.length ? moyenne + '/20' : '—'], ['À suivre', `${aSuivre.length}`]].map(([titre, valeur]) => <View key={titre} style={{ flex: 1, minWidth: 0, backgroundColor: '#FFFFFF17', padding: 11, borderRadius: 12 }}><Text numberOfLines={1} style={{ color: '#D2DCE8', fontSize: 11 }}>{titre}</Text><Text adjustsFontSizeToFit numberOfLines={1} style={{ color: 'white', fontSize: 18, fontWeight: '800', marginTop: 3 }}>{valeur}</Text></View>)}</View>
    </Card>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingHorizontal: 4, marginTop: 8 }}>
      <Pressable accessibilityRole="button" onPress={() => router.navigate('/firestore/profil')} style={{ justifyContent: 'center', minHeight: 46 }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: C.blue }}>Mon profil</Text>
      </Pressable>
      <Deconnexion />
    </View>
    <Label>Accès rapide</Label><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{raccourcis.map(([titre, icone, chemin]) => <Pressable key={titre} accessibilityRole="button" onPress={() => router.push(chemin as any)} style={({ pressed }) => [{ flexGrow: 1, flexBasis: '42%', minHeight: 84, backgroundColor: C.white, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.line }, pressed && uiStyles.pressed]}><Text style={{ fontSize: 20, color: C.blue }}>{icone}</Text><Text style={{ fontWeight: '700', color: C.navy, marginTop: 7 }}>{titre}</Text></Pressable>)}</View>
    <Label>À suivre</Label>{aSuivre.length ? aSuivre.map(e => <Pressable key={e.id} accessibilityRole="button" onPress={() => router.push(`/etudiants/${e.id}` as any)} style={({ pressed }) => pressed && uiStyles.pressed}><Card style={{ marginBottom: 9 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}><View style={{ flex: 1, minWidth: 0 }}><Text numberOfLines={1} style={{ fontWeight: '700', color: C.navy }}>{e.prenom} {e.nom}</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>{e.moyenne}/20 · {e.presence}%</Text></View><Badge text="Élevé" color={C.red} /></View></Card></Pressable>) : <Text style={{ color: C.muted }}>Aucun étudiant à risque élevé.</Text>}
  </ScrollView></Screen>;
}
