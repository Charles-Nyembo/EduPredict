import {
  addDoc,
  collection,
  type DocumentData,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

import { avecRisque, indicateursParEtudiant } from '@/services/indicateurs';
import { firestore } from '@/db/config_firebase';
import { enregistrerAlerteSiRisqueEleve, supprimerAlerte, synchroniserAlerte } from '@/db/alertes_realtime';

export type Promotion = { id: string; nom: string; annee: string };
export type Etudiant = { id: string; matricule: string; nom: string; prenom: string; sexe: 'M' | 'F'; promotionId: string; promotion?: string; presence?: number; moyenne?: number; risque?: 'Faible' | 'Modéré' | 'Élevé' };
export type Cours = { id: string; nom: string; credits: number; promotionId: string };
export type Note = { id: string; etudiantId: string; coursId: string; valeur: number; date: string; type: string };
export type Presence = { id: string; etudiantId: string; coursId: string; date: string; statut: 'Présent' | 'Absent' | 'Retard' };
export type Prediction = { id: string; etudiantId: string; probabiliteEchec: number; niveau: 'faible' | 'moyen' | 'eleve'; facteurs: string[]; date: string };
export type Utilisateur = { id: string; nom: string; prenom: string; email: string; role: 'enseignant' };

function database() {
  if (!firestore) throw new Error('Firebase nâ€™est pas configurÃ©. ComplÃ©tez les variables EXPO_PUBLIC_FIREBASE_* dans .env.');
  return firestore;
}

const all = async <T>(name: string, sortBy?: string): Promise<T[]> => {
  const ref = collection(database(), name);
  const snapshot = await getDocs(sortBy ? query(ref, orderBy(sortBy)) : ref);
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }) as T);
};

const one = async <T>(name: string, id: string): Promise<T | undefined> => {
  const snapshot = await getDoc(doc(database(), name, id));
  return snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as T) : undefined;
};

const create = async <T extends object>(name: string, value: T) => {
  const ref = await addDoc(collection(database(), name), value);
  return { id: ref.id, ...value };
};

const update = async <T extends object>(name: string, id: string, value: Partial<T>) => {
  await updateDoc(doc(database(), name, id), value as Partial<DocumentData>);
  return one<T>(name, id);
};

const remove = (name: string, id: string) => deleteDoc(doc(database(), name, id));

export const getPromotions = () => all<Promotion>('promotions', 'nom');
export const getPromotion = (id: string) => one<Promotion>('promotions', id);
export const ajouterPromotion = (value: Omit<Promotion, 'id'>) => create('promotions', value);
export const modifierPromotion = (id: string, value: Partial<Omit<Promotion, 'id'>>) => update<Promotion>('promotions', id, value);
export const supprimerPromotion = (id: string) => remove('promotions', id);

export const getEtudiants = async () => (await all<Etudiant>('etudiants', 'nom')).map(item => ({ ...item, presence: item.presence ?? 100, moyenne: item.moyenne ?? 0, risque: item.risque ?? 'Faible' as const }));
export const getEtudiant = async (id: string) => {
  const item = await one<Etudiant>('etudiants', id);
  return item ? { ...item, presence: item.presence ?? 100, moyenne: item.moyenne ?? 0, risque: item.risque ?? 'Faible' as const } : undefined;
};
export const getEtudiantsPromotion = async (promotionId: string) => {
  const snapshot = await getDocs(query(collection(database(), 'etudiants'), where('promotionId', '==', promotionId), orderBy('nom')));
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }) as Etudiant);
};
export const ajouterEtudiant = (value: Omit<Etudiant, 'id' | 'promotion' | 'presence' | 'moyenne' | 'risque'>) => create('etudiants', value);
export const modifierEtudiant = async (id: string, value: Omit<Etudiant, 'id' | 'promotion' | 'presence' | 'moyenne' | 'risque'>) => {
  // setDoc sans merge retire les anciennes propriétés hors schéma lors d'une modification.
  await setDoc(doc(database(), 'etudiants', id), value);
  void recalculerIndicateursEtudiant(id);
  return getEtudiant(id);
};
export const supprimerEtudiant = async (id: string) => {
  await remove('etudiants', id);
  void synchroniserAlerte(id, () => supprimerAlerte(id));
};

// Les indicateurs ne sont pas des colonnes du document étudiant.
export async function dossiersFirestore() {
  const [etudiants, notes, presences] = await Promise.all([getEtudiants(), getNotes(), getPresences()]);
  const mesures = indicateursParEtudiant(notes, presences);
  return etudiants.map(e => avecRisque(e, mesures(e.id)));
}

export function recalculerIndicateursEtudiant(id: string) {
  return synchroniserAlerte(id, async () => {
    const lire = (nom: string) => getDocs(query(collection(database(), nom), where('etudiantId', '==', id)));
    const [etudiant, notes, appels] = await Promise.all([getEtudiant(id), lire('notes'), lire('presences')]);
    if (!etudiant) return supprimerAlerte(id);
    const mesures = indicateursParEtudiant(
      notes.docs.map(d => ({ etudiantId: id, valeur: d.data().valeur })),
      appels.docs.map(d => ({ etudiantId: id, statut: d.data().present })),
    );
    await enregistrerAlerteSiRisqueEleve(avecRisque(etudiant, mesures(id)));
  });
}

export const getCours = () => all<Cours>('cours', 'nom');
export const getCoursById = (id: string) => one<Cours>('cours', id);
export const ajouterCours = (value: Omit<Cours, 'id'>) => create('cours', value);
export const modifierCours = async (id: string, value: Omit<Cours, 'id'>) => {
  await setDoc(doc(database(), 'cours', id), value);
  return getCoursById(id);
};
export const supprimerCours = (id: string) => remove('cours', id);

export const getNotes = () => all<Note>('notes', 'date');
export const getNotesEtudiant = async (etudiantId: string) => {
  const snapshot = await getDocs(query(collection(database(), 'notes'), where('etudiantId', '==', etudiantId), orderBy('date', 'desc')));
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }) as Note);
};
export const ajouterNote = async (value: Omit<Note, 'id'>) => {
  const result = await create('notes', value);
  void recalculerIndicateursEtudiant(value.etudiantId);
  return result;
};
export const modifierNote = async (id: string, value: Partial<Omit<Note, 'id'>>) => {
  const previous = await one<Note>('notes', id);
  const result = await update<Note>('notes', id, value);
  if (previous) void recalculerIndicateursEtudiant(previous.etudiantId);
  if (value.etudiantId && value.etudiantId !== previous?.etudiantId) void recalculerIndicateursEtudiant(value.etudiantId);
  return result;
};
export const supprimerNote = async (id: string) => {
  const previous = await one<Note>('notes', id);
  await remove('notes', id);
  if (previous) void recalculerIndicateursEtudiant(previous.etudiantId);
};

export const getPresences = async () => (await all<Omit<Presence, 'statut'> & { present: Presence['statut'] }>('presences', 'date'))
  .map(({ present, ...item }) => ({ ...item, statut: present }));
export const enregistrerPresence = async (value: Omit<Presence, 'id'>) => {
  const id = `${value.etudiantId}_${value.coursId}_${value.date}`;
  const { statut, ...references } = value;
  await setDoc(doc(database(), 'presences', id), { ...references, present: statut }, { merge: true });
  void recalculerIndicateursEtudiant(value.etudiantId);
  return { id, ...value };
};
export const supprimerPresence = async (id: string) => {
  const previous = await one<Presence>('presences', id);
  await remove('presences', id);
  if (previous) void recalculerIndicateursEtudiant(previous.etudiantId);
};

export const getPredictions = () => all<Prediction>('predictions', 'date');
export const getPrediction = (id: string) => one<Prediction>('predictions', id);
export const ajouterPrediction = (value: Omit<Prediction, 'id'>) => create('predictions', value);
export const modifierPrediction = (id: string, value: Partial<Omit<Prediction, 'id'>>) => update<Prediction>('predictions', id, value);
export const supprimerPrediction = (id: string) => remove('predictions', id);

export const getUtilisateur = (id: string) => one<Utilisateur>('utilisateurs', id);
export const enregistrerUtilisateur = (id: string, value: Omit<Utilisateur, 'id'>) => setDoc(doc(database(), 'utilisateurs', id), value);
export const modifierUtilisateur = (id: string, value: Partial<Omit<Utilisateur, 'id'>>) => updateDoc(doc(database(), 'utilisateurs', id), value);
export const supprimerUtilisateur = (id: string) => remove('utilisateurs', id);

// Deux appareils peuvent ouvrir la mÃªme session en mÃªme temps.
export async function initialiserProfil(profil: Utilisateur): Promise<Utilisateur> {
  const { id, ...donnees } = profil;
  const db = database();
  const ref = doc(db, 'utilisateurs', id);
  const utilisateur = await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(ref);
    if (snapshot.exists()) {
      const utilisateur = snapshot.data();
      if (utilisateur.role !== 'enseignant') throw new Error('role-invalide');
      return { ...utilisateur, id } as Utilisateur;
    }
    transaction.set(ref, donnees);
    return profil;
  });
  return utilisateur;
}


