import { useEnseignant } from '@/components/session';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions, type TextInputProps, type ViewStyle } from 'react-native';

export const C = { bg: '#F4F6F9', white: '#FFFFFF', navy: '#142A43', blue: '#2868E8', muted: '#718096', line: '#E3E8EF', green: '#16845F', red: '#C83F4B', amber: '#A96500', pale: '#EAF1FF' };

export function Screen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compact = width < 480;
  return <View style={[s.screen, { paddingTop: Math.max(insets.top, compact ? 12 : 20), paddingHorizontal: compact ? 16 : width < 900 ? 24 : 36 }]}>{children}</View>;
}

export function Header({ title, eyebrow, back, profil = true }: { title: string; eyebrow?: string; back?: boolean; profil?: boolean }) {
  const { initiales } = useEnseignant();
  const { width } = useWindowDimensions();
  return <View style={[s.header, { marginBottom: width < 480 ? 16 : 24, gap: width < 480 ? 9 : 14 }]}>
    {back && <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={s.back}><Text style={s.backText}>‹</Text></Pressable>}
    <View style={s.headerCopy}>{eyebrow && <Text style={s.eyebrow}>{eyebrow.toUpperCase()}</Text>}<Text numberOfLines={2} style={[s.title, { fontSize: width < 480 ? 23 : 28 }]}>{title}</Text></View>
    {profil && <Pressable accessibilityRole="button" accessibilityLabel="Voir mon profil" onPress={() => router.navigate('/firestore/profil')} style={s.avatar}><Text style={s.avatarText}>{initiales}</Text></Pressable>}
  </View>;
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { width } = useWindowDimensions();
  return <View style={[s.card, { padding: width < 480 ? 14 : 20 }, style]}>{children}</View>;
}

export function Button({ label, onPress, secondary = false, disabled = false }: { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [s.button, secondary && s.buttonSecondary, (disabled || pressed) && { opacity: 0.65 }]}><Text style={[s.buttonText, secondary && s.buttonTextSecondary]}>{label}</Text></Pressable>;
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return <View style={s.field}><Text nativeID={`field-label-${label}`} style={s.label}>{label}</Text><TextInput {...props} accessibilityLabel={props.accessibilityLabel ?? label} placeholderTextColor={C.muted} style={[s.input, props.style]} /></View>;
}

export function Badge({ text, color = C.blue }: { text: string; color?: string }) {
  return <View style={[s.badge, { backgroundColor: `${color}18` }]}><Text style={[s.badgeText, { color }]}>{text}</Text></View>;
}

export function Row({ children, onPress }: { children: ReactNode; onPress?: () => void }) {
  return onPress ? <Pressable onPress={onPress} style={s.row}>{children}</Pressable> : <View style={s.row}>{children}</View>;
}

export function Label({ children }: { children: ReactNode }) { return <Text style={s.section}>{children}</Text>; }
export const styles = { pressed: { opacity: 0.75 } };

const s = StyleSheet.create({
  screen: { flex: 1, width: '100%', maxWidth: 1120, alignSelf: 'center', backgroundColor: C.bg, paddingBottom: 8 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  headerCopy: { flex: 1, minWidth: 0 },
  back: { width: 44, height: 44, flexShrink: 0, borderRadius: 14, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 27, color: C.navy, lineHeight: 32 },
  eyebrow: { fontSize: 12, letterSpacing: 1, fontWeight: '700', color: C.muted, marginBottom: 5 },
  title: { fontWeight: '800', color: C.navy, letterSpacing: -0.5, lineHeight: 34 },
  avatar: { width: 46, height: 46, flexShrink: 0, borderRadius: 14, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: C.blue, fontWeight: '800', fontSize: 14 },
  card: { backgroundColor: C.white, borderRadius: 18, borderWidth: 1, borderColor: C.line, gap: 12, minWidth: 0 },
  button: { minHeight: 48, minWidth: 44, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: C.white, fontWeight: '700', fontSize: 15, lineHeight: 20, textAlign: 'center' },
  buttonSecondary: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  buttonTextSecondary: { color: C.navy },
  field: { width: '100%', minWidth: 0, gap: 7 },
  label: { fontSize: 14, lineHeight: 19, fontWeight: '700', color: C.navy },
  input: { width: '100%', minHeight: 50, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 16, lineHeight: 22, color: C.navy, backgroundColor: C.white },
  badge: { alignSelf: 'flex-start', maxWidth: '100%', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  badgeText: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, paddingVertical: 12 },
  section: { fontSize: 17, lineHeight: 23, fontWeight: '800', color: C.navy, marginBottom: 10, marginTop: 10 },
});
