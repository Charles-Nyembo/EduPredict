import { onValue, ref, remove, runTransaction, type Unsubscribe } from 'firebase/database';
import { realtimeDatabase } from '@/db/config_firebase';

export type AlerteRisque = {
  id: string;
  etudiantId: string;
  nom: string;
  prenom: string;
  niveau: 'Élevé';
  moyenne: number;
  presence: number;
  date: string;
  cloturee?: boolean;
};

export const alertesTempsReelActivees = Boolean(realtimeDatabase);

type Dossier = Pick<AlerteRisque, 'nom' | 'prenom' | 'moyenne' | 'presence'> & { id: string; risque: string };

function chemin(id: string) {
  if (!realtimeDatabase) throw new Error('Realtime Database non configurée.');
  if (!id || /[.#$\[\]\/]/.test(id)) throw new Error('Identifiant incompatible avec Realtime Database.');
  return ref(realtimeDatabase, `alertes/${id}`);
}

export function ecouterAlertes(callback: (items: AlerteRisque[]) => void, onError: () => void): Unsubscribe | undefined {
  if (!realtimeDatabase) return;
  return onValue(ref(realtimeDatabase, 'alertes'), snapshot => {
    const items: AlerteRisque[] = [];
    snapshot.forEach(child => {
      const item = child.val();
      if (child.key && !item?.cloturee && item?.niveau === 'Élevé' && typeof item.date === 'string') {
        items.push({ ...item, id: child.key });
      }
    });
    callback(items.sort((a, b) => b.date.localeCompare(a.date)));
  }, onError);
}

export function ecouterConnexion(callback: (connecte: boolean) => void) {
  if (!realtimeDatabase) return;
  return onValue(ref(realtimeDatabase, '.info/connected'), s => callback(s.val() === true));
}

// Une clé par étudiant. Une clôture reste valable jusqu’à la fin de cet épisode.
export async function enregistrerAlerteSiRisqueEleve(student: Dossier) {
  if (student.risque !== 'Élevé') return supprimerAlerte(student.id);
  const date = new Date().toISOString();
  await runTransaction(chemin(student.id), (actuelle: AlerteRisque | null) => {
    if (actuelle?.cloturee) return;
    if (actuelle && actuelle.nom === student.nom && actuelle.prenom === student.prenom
      && actuelle.moyenne === student.moyenne && actuelle.presence === student.presence
      && actuelle.niveau === 'Élevé' && actuelle.etudiantId === student.id && actuelle.date) return;
    return {
      etudiantId: student.id, nom: student.nom, prenom: student.prenom,
      niveau: 'Élevé', moyenne: student.moyenne, presence: student.presence,
      date: actuelle?.date || date,
    };
  }, { applyLocally: false });
}

export async function cloturerAlerte(id: string) {
  await runTransaction(chemin(id), actuelle => actuelle ? { ...actuelle, cloturee: true } : null,
    { applyLocally: false });
}

export async function supprimerAlerte(id: string) {
  await remove(chemin(id));
}

// En cas de refus RTDB, la note ou la présence déjà enregistrée reste valide.
const erreurs = new Set<string>();
const observateurs = new Set<() => void>();

export function suivreErreurs(callback: () => void) {
  observateurs.add(callback);
  return () => { observateurs.delete(callback); };
}
export const nombreErreurs = () => erreurs.size;

const enCours = new Map<string, Promise<void>>();

export function synchroniserAlerte(id: string, action: () => Promise<void>) {
  const tache = (enCours.get(id) ?? Promise.resolve()).then(action).then(
    () => { erreurs.delete(id); },
    () => { erreurs.add(id); },
  ).finally(() => {
    if (enCours.get(id) === tache) enCours.delete(id);
    observateurs.forEach(callback => callback());
  });
  enCours.set(id, tache);
  return tache;
}
