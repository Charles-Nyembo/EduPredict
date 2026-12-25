import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button, C, Card, Field, Header, Screen } from '@/components/ui';
import type { Cours } from '@/db/edupredict_firestore.crud';

type Saisie = Omit<Cours, 'id'>;
type Choix = { id: string; nom: string };
type Props = { cours?: Cours; promotions: Choix[]; creerPromotion: (nom: string, annee: string) => Promise<Choix>; enregistrer: (valeurs: Saisie) => Promise<void>; annuler: () => void };

export default function FormulaireCours({ cours, promotions, creerPromotion, enregistrer, annuler }: Props) {
  const [nom, setNom] = useState(cours?.nom ?? '');
  const [credits, setCredits] = useState(String(cours?.credits ?? 1));
  const [promotionId, setPromotionId] = useState(cours?.promotionId ?? promotions[0]?.id ?? '');
  const [nouvelle, setNouvelle] = useState(!promotions.length);
  const [nomPromo, setNomPromo] = useState('');
  const [annee, setAnnee] = useState(String(new Date().getFullYear()));
  const [erreur, setErreur] = useState('');
  const [busy, setBusy] = useState(false);
  const ajouterPromotion = async () => {
    if (busy) return;
    if (!nomPromo.trim() || !annee.trim()) return setErreur('Indiquez le nom et l’année de la promotion.');
    setBusy(true);
    try { const item = await creerPromotion(nomPromo.trim(), annee.trim()); setPromotionId(item.id); setNomPromo(''); setNouvelle(false); setErreur(''); }
    catch { setErreur('Création impossible. Vérifiez que cette promotion existe déjà.'); }
    finally { setBusy(false); }
  };
  const sauvegarder = async () => {
    const value = Number(credits);
    if (busy) return;
    if (!nom.trim()) return setErreur('Le nom du cours est obligatoire.');
    if (!Number.isSafeInteger(value) || value < 1) return setErreur('Les crédits doivent être un entier positif.');
    if (!promotions.some(item => item.id === promotionId)) return setErreur('Sélectionnez une promotion.');
    setBusy(true); setErreur('');
    try { await enregistrer({ nom: nom.trim(), credits: value, promotionId }); }
    catch { setErreur('Impossible d’enregistrer le cours. Réessayez.'); setBusy(false); }
  };
  return <Screen><Header title={cours ? 'Modifier le cours' : 'Nouveau cours'} />
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 14, paddingBottom: 32 }}>
      <Card style={{ width: '100%', maxWidth: 720, alignSelf: 'center' }}><Text style={{ color: C.navy, fontWeight: '700' }}>Promotion</Text>
        {nouvelle ? <><Field label="Nom de la promotion" value={nomPromo} onChangeText={setNomPromo} placeholder="Ex. BAC4 IA" /><Field label="Année" value={annee} onChangeText={setAnnee} placeholder="2026-2027" />
          <Button disabled={busy} label="Créer la promotion" onPress={() => { void ajouterPromotion(); }} />
          {!!promotions.length && <Button disabled={busy} secondary label="Choisir une promotion existante" onPress={() => { setNouvelle(false); setErreur(''); }} />}</>
        : <><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{promotions.map(item => <Button key={item.id} disabled={busy} secondary={promotionId !== item.id} label={`${promotionId === item.id ? '✓ ' : ''}${item.nom}`} onPress={() => setPromotionId(item.id)} />)}</View><Button secondary disabled={busy} label="+ Nouvelle promotion" onPress={() => { setNouvelle(true); setErreur(''); }} /></>}
      </Card>
      <Card style={{ width: '100%', maxWidth: 720, alignSelf: 'center' }}><Field label="Nom du cours" value={nom} onChangeText={setNom} placeholder="Ex. Programmation mobile" /><Field label="Crédits" value={credits} onChangeText={setCredits} keyboardType="number-pad" /></Card>
      {!!erreur && <Text accessibilityRole="alert" style={{ color: C.red }}>{erreur}</Text>}
      <Button disabled={busy || nouvelle} label={cours ? 'Enregistrer les modifications' : 'Enregistrer le cours'} onPress={() => { void sauvegarder(); }} />
      <Button secondary disabled={busy} label="Annuler" onPress={annuler} />
    </ScrollView>
  </Screen>;
}
