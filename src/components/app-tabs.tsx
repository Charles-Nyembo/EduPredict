import { Tabs } from 'expo-router';
import { Platform, Text, useWindowDimensions, type ColorValue } from 'react-native';

export default function AppTabs() {
  const { width } = useWindowDimensions();
  const compact = width < 480;
  return <Tabs screenOptions={{
    headerShown: false,
    tabBarActiveTintColor: '#2868E8',
    tabBarInactiveTintColor: '#718096',
    tabBarLabelStyle: { fontSize: compact ? 10 : 12, fontWeight: '600', lineHeight: 16 },
    tabBarItemStyle: { flex: 1, minWidth: 0, paddingHorizontal: compact ? 0 : 6 },
    tabBarStyle: {
      width: '100%', maxWidth: 1120, alignSelf: 'center', height: Platform.OS === 'ios' ? 84 : compact ? 64 : 72,
      paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 24 : 8,
      borderTopColor: '#E3E8EF', backgroundColor: '#FFFFFF',
    },
  }}>
    <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarLabel: 'Accueil', tabBarIcon: ({ color, size }) => <TabIcon symbol="⌂" color={color} size={size} /> }} />
    <Tabs.Screen name="etudiants/index" options={{ title: 'Étudiants', tabBarLabel: 'Étudiants', tabBarIcon: ({ color, size }) => <TabIcon symbol="◉" color={color} size={size} /> }} />
    <Tabs.Screen name="cours/index" options={{ title: 'Cours', tabBarLabel: 'Cours', tabBarIcon: ({ color, size }) => <TabIcon symbol="▤" color={color} size={size} /> }} />
    <Tabs.Screen name="notes/index" options={{ title: 'Notes', tabBarLabel: 'Notes', tabBarIcon: ({ color, size }) => <TabIcon symbol="＋" color={color} size={size} /> }} />
    <Tabs.Screen name="presences/index" options={{ title: 'Appel', tabBarLabel: 'Appel', tabBarIcon: ({ color, size }) => <TabIcon symbol="✓" color={color} size={size} /> }} />
    <Tabs.Screen name="predictions/index" options={{ title: 'Risques', tabBarLabel: 'Risques', tabBarIcon: ({ color, size }) => <TabIcon symbol="⚑" color={color} size={size} /> }} />
    <Tabs.Screen name="promotions/formulaire" options={{ href: null }} />
    <Tabs.Screen name="promotions/index" options={{ href: null }} />
    <Tabs.Screen name="firestore" options={{ href: null }} />
    <Tabs.Screen name="etudiants/formulaire" options={{ href: null }} />
    <Tabs.Screen name="predictions/resultat" options={{ href: null }} />
    <Tabs.Screen name="etudiants/[id]" options={{ href: null }} />
    <Tabs.Screen name="cours/[id]" options={{ href: null }} />
  </Tabs>;
}

function TabIcon({ symbol, color, size }: { symbol: string; color: ColorValue; size: number }) {
  return <Text style={{ color, fontSize: size, fontWeight: '700' }}>{symbol}</Text>;
}
