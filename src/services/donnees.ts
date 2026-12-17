export type Etudiant = { id: string; nom: string; prenom: string; email: string; promotion: string; presence: number; moyenne: number; risque: 'Faible' | 'Modéré' | 'Élevé' };
export type Cours = { id: string; nom: string; code: string; enseignant: string; salle: string; horaire: string; coefficient: number };
export type Note = { id: string; etudiantId: string; coursId: string; valeur: number; date: string; type: string };
export type Presence = { id: string; etudiantId: string; coursId: string; date: string; statut: 'Présent' | 'Absent' | 'Retard' };

export const promotions = ['Bac4 IA', 'Bac4 GL', 'Bac4 SI', 'Bac3 IAGE'];

// Données de démonstration avec des prénoms et noms courants au Haut-Katanga.
export const etudiants: Etudiant[] = [
  { id: 'ET-2401', prenom: 'Grâce', nom: 'Ilunga', email: 'grace.ilunga@edupredict.cd', promotion: 'Bac4 IA', presence: 96, moyenne: 15.8, risque: 'Faible' },
  { id: 'ET-2402', prenom: 'Trésor', nom: 'Mwamba', email: 'tresor.mwamba@edupredict.cd', promotion: 'Bac4 GL', presence: 72, moyenne: 10.4, risque: 'Modéré' },
  { id: 'ET-2403', prenom: 'Chantal', nom: 'Mulumba', email: 'chantal.mulumba@edupredict.cd', promotion: 'Bac4 IA', presence: 58, moyenne: 8.2, risque: 'Élevé' },
  { id: 'ET-2404', prenom: 'Fabrice', nom: 'Kabasele', email: 'fabrice.kabasele@edupredict.cd', promotion: 'Bac4 SI', presence: 89, moyenne: 13.1, risque: 'Faible' },
  { id: 'ET-2405', prenom: 'Grâce', nom: 'Kalonji', email: 'grace.kalonji@edupredict.cd', promotion: 'Bac4 GL', presence: 64, moyenne: 9.6, risque: 'Élevé' },
  { id: 'ET-2406', prenom: 'Patrick', nom: 'Kapenda', email: 'patrick.kapenda@edupredict.cd', promotion: 'Bac4 SI', presence: 92, moyenne: 14.2, risque: 'Faible' },
  { id: 'ET-2407', prenom: 'Nadine', nom: 'Banza', email: 'nadine.banza@edupredict.cd', promotion: 'Bac3 IAGE', presence: 83, moyenne: 12.4, risque: 'Modéré' },
  { id: 'ET-2408', prenom: 'Junior', nom: 'Lukusa', email: 'junior.lukusa@edupredict.cd', promotion: 'Bac4 IA', presence: 77, moyenne: 11.8, risque: 'Modéré' },
];

export const cours: Cours[] = [
  { id: 'IA401', nom: 'Programmation et Intelligence Artificielle', code: 'IA401', enseignant: 'KIBWIKA MUSA Jason', salle: 'A-204', horaire: 'Lun. · 09:00', coefficient: 3 },
  { id: 'IA402', nom: 'Apprentissage automatique', code: 'IA402', enseignant: 'MWAMBA KASONGO Dahouda', salle: 'B-108', horaire: 'Mar. · 11:00', coefficient: 2 },
  { id: 'IA403', nom: 'Programmation de jeu Vidéo avec Python', code: 'IA403', enseignant: 'KAPEND KATUAL Daniel', salle: 'A-112', horaire: 'Mer. · 14:00', coefficient: 2 },
  { id: 'IA404', nom: 'Mécatronique', code: 'IA404', enseignant: 'MUKANDA LUGENGO PAPY', salle: 'C-301', horaire: 'Jeu. · 08:30', coefficient: 3 },
  { id: 'IA405', nom: 'Langage de programmation Mobile', code: 'IA405', enseignant: 'KARINDA MUSUMBU', salle: 'B-205', horaire: 'Ven. · 10:00', coefficient: 1 },
];

export const notes: Note[] = [
  { id: 'N-01', etudiantId: 'ET-2401', coursId: 'IA401', valeur: 16.5, date: '2026-12-12', type: 'Examen' },
  { id: 'N-02', etudiantId: 'ET-2401', coursId: 'IA402', valeur: 15, date: '2026-12-10', type: 'TP' },
  { id: 'N-03', etudiantId: 'ET-2402', coursId: 'IA401', valeur: 10, date: '2026-12-12', type: 'Examen' },
  { id: 'N-04', etudiantId: 'ET-2403', coursId: 'IA401', valeur: 7.5, date: '2026-12-12', type: 'Examen' },
  { id: 'N-05', etudiantId: 'ET-2404', coursId: 'IA402', valeur: 14, date: '2026-12-10', type: 'TP' },
  { id: 'N-06', etudiantId: 'ET-2405', coursId: 'IA403', valeur: 8, date: '2026-12-09', type: 'Examen' },
  { id: 'N-07', etudiantId: 'ET-2406', coursId: 'IA404', valeur: 14.5, date: '2026-12-08', type: 'Examen' },
  { id: 'N-08', etudiantId: 'ET-2407', coursId: 'IA403', valeur: 12, date: '2026-12-09', type: 'TP' },
];

export const presences: Presence[] = [
  { id: 'P-01', etudiantId: 'ET-2401', coursId: 'IA401', date: '2026-12-16', statut: 'Présent' },
  { id: 'P-02', etudiantId: 'ET-2402', coursId: 'IA401', date: '2026-12-16', statut: 'Retard' },
  { id: 'P-03', etudiantId: 'ET-2403', coursId: 'IA401', date: '2026-12-16', statut: 'Absent' },
  { id: 'P-04', etudiantId: 'ET-2404', coursId: 'IA401', date: '2026-12-16', statut: 'Présent' },
  { id: 'P-05', etudiantId: 'ET-2405', coursId: 'IA401', date: '2026-12-16', statut: 'Absent' },
  { id: 'P-06', etudiantId: 'ET-2406', coursId: 'IA401', date: '2026-12-16', statut: 'Présent' },
  { id: 'P-07', etudiantId: 'ET-2407', coursId: 'IA403', date: '2026-12-16', statut: 'Présent' },
  { id: 'P-08', etudiantId: 'ET-2408', coursId: 'IA404', date: '2026-12-16', statut: 'Retard' },
];

export const getEtudiant = (id: string) => etudiants.find(x => x.id === id);
export const getCours = (id: string) => cours.find(x => x.id === id);
export const getNotesEtudiant = (id: string) => notes.filter(x => x.etudiantId === id);
export const ajouterEtudiant = (input: Omit<Etudiant, 'id' | 'moyenne' | 'presence' | 'risque'>) => {
  const nextNumber = Math.max(2400, ...etudiants.map(e => Number(e.id.replace('ET-', '')))) + 1;
  const item: Etudiant = { ...input, id: `ET-${nextNumber}`, moyenne: 0, presence: 100, risque: 'Faible' };
  etudiants.push(item);
  return item;
};
export const modifierEtudiant = (id: string, changes: Partial<Pick<Etudiant, 'prenom' | 'nom' | 'email' | 'promotion'>>) => {
  const item = getEtudiant(id);
  if (!item) return undefined;
  Object.assign(item, changes);
  return item;
};
export const calculerRisque = (moyenne: number, presence: number): Etudiant['risque'] => moyenne < 10 && presence < 70 ? 'Élevé' : moyenne < 11 || presence < 75 ? 'Modéré' : 'Faible';
export const ajouterNote = (input: Omit<Note, 'id'>) => { const item = { ...input, id: `N-${String(notes.length + 1).padStart(2, '0')}` }; notes.unshift(item); return item; };
export const enregistrerPresence = (input: Omit<Presence, 'id'>) => { const item = { ...input, id: `P-${String(presences.length + 1).padStart(2, '0')}` }; const idx = presences.findIndex(p => p.etudiantId === input.etudiantId && p.coursId === input.coursId && p.date === input.date); if (idx >= 0) presences[idx] = item; else presences.unshift(item); return item; };
