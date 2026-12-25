import type { SQLiteDatabase } from 'expo-sqlite';
import { enregistrerAlerteSiRisqueEleve, supprimerAlerte, synchroniserAlerte } from '@/db/alertes_realtime';

export type Etudiant = { id: string; matricule: string; nom: string; prenom: string; sexe: 'M' | 'F'; promotion: string; presence: number; moyenne: number; risque: 'Faible' | 'Modéré' | 'Élevé' };
export type Cours = { id: string; nom: string; credits: number; promotion?: string };
export type Note = { id: string; etudiantId: string; coursId: string; valeur: number; date: string; type: string };
export type Presence = { id: string; etudiantId: string; coursId: string; date: string; statut: 'Présent' | 'Absent' | 'Retard' };

let db: SQLiteDatabase;
const ETUDIANT_SELECT = `
  SELECT e.id, e.matricule, e.nom, e.prenom, e.sexe, p.nom AS promotion,
    COALESCE((SELECT ROUND(AVG(CASE WHEN pr.present = 'Présent' THEN 100 WHEN pr.present = 'Retard' THEN 50 ELSE 0 END)) FROM presences pr WHERE pr.etudiant_id = e.id), 100) AS presence,
    COALESCE((SELECT ROUND(AVG(n.valeur), 1) FROM notes n WHERE n.etudiant_id = e.id), 0) AS moyenne,
    CASE
      WHEN COALESCE((SELECT AVG(n.valeur) FROM notes n WHERE n.etudiant_id = e.id), 20) < 10
        AND COALESCE((SELECT AVG(CASE WHEN pr.present = 'Présent' THEN 100 WHEN pr.present = 'Retard' THEN 50 ELSE 0 END) FROM presences pr WHERE pr.etudiant_id = e.id), 100) < 70 THEN 'Élevé'
      WHEN COALESCE((SELECT AVG(n.valeur) FROM notes n WHERE n.etudiant_id = e.id), 20) < 11
        OR COALESCE((SELECT AVG(CASE WHEN pr.present = 'Présent' THEN 100 WHEN pr.present = 'Retard' THEN 50 ELSE 0 END) FROM presences pr WHERE pr.etudiant_id = e.id), 100) < 75 THEN 'Modéré'
      ELSE 'Faible'
    END AS risque
  FROM etudiants e JOIN promotions p ON p.id = e.promotion_id`;

export const promotions: string[] = [];
export const etudiants: Etudiant[] = [];
export const cours: Cours[] = [];
export const notes: Note[] = [];
export const presences: Presence[] = [];
export type Promotion = { id: string; nom: string; annee: string };
const COURS_SELECT = `
  SELECT c.id, c.nom, c.credits, p.nom AS promotion
  FROM cours c JOIN promotions p ON p.id = c.promotion_id`;

function refreshCours() {
  cours.splice(0, cours.length, ...db.getAllSync<Cours>(COURS_SELECT + ' ORDER BY c.nom, p.nom'));
}

export function initialiserCrud(database: SQLiteDatabase) {
  db = database;
  refreshPromotions();
  refreshEtudiants();
  refreshCours();
  refreshNotes();
  refreshPresences();
}

function refreshPromotions() {
  promotions.splice(0, promotions.length, ...db.getAllSync<{ nom: string }>('SELECT nom FROM promotions ORDER BY nom').map(row => row.nom));
}

function refreshEtudiants() {
  const avant = new Map(etudiants.map(e => [e.id, e]));
  etudiants.splice(0, etudiants.length, ...db.getAllSync<Etudiant>(`${ETUDIANT_SELECT} ORDER BY e.nom, e.prenom`));
  // Ne pas réécrire toute la promotion à chaque ligne de l'appel.
  for (const e of etudiants) {
    const precedent = avant.get(e.id);
    if (precedent?.risque !== 'Élevé' && e.risque !== 'Élevé') continue;
    if (precedent?.risque === e.risque && precedent.moyenne === e.moyenne && precedent.presence === e.presence
      && precedent.nom === e.nom && precedent.prenom === e.prenom) continue;
    void synchroniserAlerte(e.id, () => enregistrerAlerteSiRisqueEleve(e));
  }
}

export function ajouterPromotion(nom: string, annee = String(new Date().getFullYear())) {
  const normalizedName = nom.trim();
  const normalizedYear = annee.trim();
  if (!normalizedName) throw new Error('Le nom de la promotion est obligatoire.');
  if (!normalizedYear) throw new Error('Lâ€™annÃ©e acadÃ©mique est obligatoire.');
  const existing = db.getFirstSync<{ id: string }>('SELECT id FROM promotions WHERE LOWER(nom) = LOWER(?)', normalizedName);
  if (existing) throw new Error('Cette promotion existe dÃ©jÃ .');
  const id = `PROM-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  db.runSync('INSERT INTO promotions (id, nom, annee) VALUES (?, ?, ?)', id, normalizedName, normalizedYear);
  refreshPromotions();
  return normalizedName;
}

export function getPromotions() {
  return db.getAllSync<Promotion>('SELECT id, nom, annee FROM promotions ORDER BY annee DESC, nom COLLATE NOCASE');
}

export function ajouterCours(input: Cours) {
  const promotionNom = input.promotion ?? promotions[0];
  const promotion = promotionNom ? db.getFirstSync<{ id: string }>('SELECT id FROM promotions WHERE nom = ?', promotionNom) : undefined;
  if (!promotion) throw new Error('CrÃ©ez une promotion avant dâ€™ajouter un cours.');
  db.runSync('INSERT INTO cours (id, nom, credits, promotion_id) VALUES (?, ?, ?, ?)', input.id, input.nom, input.credits, promotion.id);
  refreshCours();
  return getCours(input.id)!;
}

export function modifierCours(id: string, changes: Partial<Omit<Cours, 'id'>>) {
  const current = getCours(id);
  if (!current) return undefined;
  const next = { ...current, ...changes };
  const promotion = next.promotion ? db.getFirstSync<{ id: string }>('SELECT id FROM promotions WHERE nom = ?', next.promotion) : undefined;
  if (!promotion) throw new Error('SÃ©lectionnez une promotion valide.');
  db.runSync('UPDATE cours SET nom = ?, credits = ?, promotion_id = ? WHERE id = ?', next.nom, next.credits, promotion.id, id);
  refreshCours();
  return getCours(id);
}

export function supprimerCours(id: string) {
  const result = db.runSync('DELETE FROM cours WHERE id = ?', id);
  refreshCours();
  refreshNotes();
  refreshPresences();
  return result;
}

function refreshNotes() {
  notes.splice(0, notes.length, ...db.getAllSync<Note>('SELECT id, etudiant_id AS etudiantId, cours_id AS coursId, valeur, date, type FROM notes ORDER BY date DESC, id DESC'));
}

function refreshPresences() {
  presences.splice(0, presences.length, ...db.getAllSync<Presence>("SELECT id, etudiant_id AS etudiantId, cours_id AS coursId, date, present AS statut FROM presences ORDER BY date DESC, id DESC"));
}

export const getEtudiant = (id: string) => db.getFirstSync<Etudiant>(`${ETUDIANT_SELECT} WHERE e.id = ?`, id) ?? undefined;
export const getCours = (id: string) => db.getFirstSync<Cours>(COURS_SELECT + ' WHERE c.id = ?', id) ?? undefined;
export const getNotesEtudiant = (id: string) => db.getAllSync<Note>('SELECT id, etudiant_id AS etudiantId, cours_id AS coursId, valeur, date, type FROM notes WHERE etudiant_id = ? ORDER BY date DESC, id DESC', id);

export function ajouterEtudiant(input: Omit<Etudiant, 'id' | 'moyenne' | 'presence' | 'risque'>) {
  const id = `ET-${Date.now()}`;
  const promotion = db.getFirstSync<{ id: string }>('SELECT id FROM promotions WHERE nom = ?', input.promotion);
  if (!promotion) throw new Error('Cette promotion nâ€™existe pas dans la base de donnÃ©es.');
  db.runSync('INSERT INTO etudiants (id, matricule, nom, prenom, sexe, promotion_id) VALUES (?, ?, ?, ?, ?, ?)', id, input.matricule.trim(), input.nom.trim(), input.prenom.trim(), input.sexe, promotion.id);
  refreshEtudiants();
  return getEtudiant(id)!;
}

export function modifierEtudiant(id: string, changes: Partial<Pick<Etudiant, 'matricule' | 'prenom' | 'nom' | 'sexe' | 'promotion'>>) {
  const item = getEtudiant(id);
  if (!item) return undefined;
  const next = { ...item, ...changes };
  const promotion = db.getFirstSync<{ id: string }>('SELECT id FROM promotions WHERE nom = ?', next.promotion);
  if (!promotion) throw new Error('Cette promotion nâ€™existe pas dans la base de donnÃ©es.');
  db.runSync('UPDATE etudiants SET matricule = ?, nom = ?, prenom = ?, sexe = ?, promotion_id = ? WHERE id = ?', next.matricule, next.nom, next.prenom, next.sexe, promotion.id, id);
  refreshEtudiants();
  return getEtudiant(id);
}

export const supprimerEtudiant = (id: string) => {
  const result = db.runSync('DELETE FROM etudiants WHERE id = ?', id);
  if (result.changes) void synchroniserAlerte(id, () => supprimerAlerte(id));
  refreshEtudiants();
  refreshNotes();
  refreshPresences();
  return result;
};

export const ajouterNote = (input: Omit<Note, 'id'>) => {
  const id = `N-${Date.now()}`;
  db.runSync('INSERT INTO notes (id, etudiant_id, cours_id, valeur, date, type) VALUES (?, ?, ?, ?, ?, ?)', id, input.etudiantId, input.coursId, input.valeur, input.date, input.type);
  refreshNotes();
  refreshEtudiants();
  return notes.find(note => note.id === id)!;
};

export const modifierNote = (id: string, changes: Partial<Omit<Note, 'id'>>) => {
  const current = notes.find(note => note.id === id);
  if (!current) return undefined;
  const next = { ...current, ...changes };
  db.runSync('UPDATE notes SET etudiant_id = ?, cours_id = ?, valeur = ?, date = ?, type = ? WHERE id = ?', next.etudiantId, next.coursId, next.valeur, next.date, next.type, id);
  refreshNotes();
  refreshEtudiants();
  return notes.find(note => note.id === id);
};

export const supprimerNote = (id: string) => {
  const result = db.runSync('DELETE FROM notes WHERE id = ?', id);
  refreshNotes();
  refreshEtudiants();
  return result;
};

export const enregistrerPresence = (input: Omit<Presence, 'id'>) => {
  const existing = db.getFirstSync<{ id: string }>('SELECT id FROM presences WHERE etudiant_id = ? AND cours_id = ? AND date = ?', input.etudiantId, input.coursId, input.date);
  const id = existing?.id ?? `P-${Date.now()}-${input.etudiantId}`;
  db.runSync(`INSERT INTO presences (id, etudiant_id, cours_id, date, present) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT (etudiant_id, cours_id, date) DO UPDATE SET present = excluded.present`, id, input.etudiantId, input.coursId, input.date, input.statut);
  refreshPresences();
  refreshEtudiants();
  return presences.find(presence => presence.id === id)!;
};

export const calculerRisque = (moyenne: number, presence: number): Etudiant['risque'] => moyenne < 10 && presence < 70 ? 'Élevé' : moyenne < 11 || presence < 75 ? 'Modéré' : 'Faible';



