import type { SQLiteDatabase } from 'expo-sqlite';
import { doc, writeBatch, type DocumentData } from 'firebase/firestore';

import { firestore } from '@/db/config_firebase';
import { recalculerIndicateursEtudiant } from '@/db/edupredict_firestore.crud';

type DocumentToSync = { collection: string; id: string; data: DocumentData };

function facteursDepuisSQLite(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return value.split(',').map(item => item.trim()).filter(Boolean);
  }
}

export async function synchroniserSQLiteVersFirestore(db: SQLiteDatabase) {
  if (!firestore) throw new Error('Firebase Firestore nâ€™est pas configurÃ©.');
  const [promotions, cours, etudiants, notes, presences, predictions] = await Promise.all([
    db.getAllAsync<{ id: string; nom: string; annee: string }>('SELECT id, nom, annee FROM promotions'),
    db.getAllAsync<{ id: string; nom: string; credits: number; promotionId: string }>('SELECT id, nom, credits, promotion_id AS promotionId FROM cours'),
    db.getAllAsync<{ id: string; matricule: string; nom: string; prenom: string; sexe: 'M' | 'F'; promotionId: string }>('SELECT id, matricule, nom, prenom, sexe, promotion_id AS promotionId FROM etudiants'),
    db.getAllAsync<{ id: string; etudiantId: string; coursId: string; valeur: number; date: string; type: string }>('SELECT id, etudiant_id AS etudiantId, cours_id AS coursId, valeur, date, type FROM notes'),
    db.getAllAsync<{ id: string; etudiantId: string; coursId: string; date: string; statut: string }>('SELECT id, etudiant_id AS etudiantId, cours_id AS coursId, date, present AS statut FROM presences'),
    db.getAllAsync<{ id: number; etudiantId: string; probabiliteEchec: number; niveau: string; facteurs: string | null; date: string }>('SELECT id, etudiant_id AS etudiantId, probabilite_echec AS probabiliteEchec, niveau, facteurs, date FROM predictions'),
  ]);

  const documents: DocumentToSync[] = [
    ...promotions.map(({ id, ...data }) => ({ collection: 'promotions', id, data })),
    ...cours.map(({ id, ...data }) => ({ collection: 'cours', id, data })),
    ...etudiants.map(({ id, ...data }) => ({ collection: 'etudiants', id, data })),
    ...notes.map(({ id, ...data }) => ({ collection: 'notes', id, data })),
    ...presences.map(({ etudiantId, coursId, date, statut }) => ({
      collection: 'presences',
      id: `${etudiantId}_${coursId}_${date}`,
      data: { etudiantId, coursId, date, present: statut },
    })),
    ...predictions.map(({ id, facteurs, ...data }) => ({
      collection: 'predictions', id: String(id), data: {
        ...data,
        facteurs: facteursDepuisSQLite(facteurs),
      },
    })),
  ];

  for (let start = 0; start < documents.length; start += 400) {
    const batch = writeBatch(firestore);
    for (const item of documents.slice(start, start + 400)) {
      // Remplacer le document retire aussi les anciennes propriétés qui ne figurent plus
      // dans le schéma autorisé par firestore.rules.
      batch.set(doc(firestore, item.collection, item.id), item.data);
    }
    await batch.commit();
  }
  // Les écritures par lot ne passent pas par le CRUD des notes et de l'appel.
  for (const e of etudiants) void recalculerIndicateursEtudiant(e.id);
  return { total: documents.length, collections: 'promotions, cours, Ã©tudiants, notes, prÃ©sences et prÃ©dictions' };
}


