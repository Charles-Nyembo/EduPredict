type Note = { etudiantId: string; valeur: number };
type Appel = { etudiantId: string; statut: 'Présent' | 'Absent' | 'Retard' };

export type Indicateurs = { moyenne: number | null; presence: number | null };

export function niveauRisque({ moyenne, presence }: Indicateurs) {
  if (moyenne !== null && moyenne < 10 && presence !== null && presence < 70) return 'Élevé';
  if ((moyenne !== null && moyenne < 11) || (presence !== null && presence < 75)) return 'Modéré';
  return 'Faible';
}

// Conserver la précision jusqu'au calcul du risque. Une mesure absente diffère de zéro.
export function indicateursParEtudiant(notes: Note[], presences: Appel[]) {
  const totaux = new Map<string, { points: number; notes: number; assiduite: number; seances: number }>();
  function cumul(id: string) {
    let ligne = totaux.get(id);
    if (!ligne) {
      ligne = { points: 0, notes: 0, assiduite: 0, seances: 0 };
      totaux.set(id, ligne);
    }
    return ligne;
  }
  for (const note of notes) {
    if (!Number.isFinite(note.valeur) || note.valeur < 0 || note.valeur > 20) continue;
    const ligne = cumul(note.etudiantId);
    ligne.points += note.valeur;
    ligne.notes++;
  }
  for (const appel of presences) {
    if (!['Présent', 'Absent', 'Retard'].includes(appel.statut)) continue;
    const ligne = cumul(appel.etudiantId);
    ligne.assiduite += appel.statut === 'Présent' ? 100 : appel.statut === 'Retard' ? 50 : 0;
    ligne.seances++;
  }
  return (id: string): Indicateurs => {
    const ligne = totaux.get(id);
    return {
      moyenne: ligne?.notes ? ligne.points / ligne.notes : null,
      presence: ligne?.seances ? ligne.assiduite / ligne.seances : null,
    };
  };
}

export function avecRisque<T extends { id: string }>(etudiant: T, mesures: Indicateurs) {
  return {
    ...etudiant, mesures, risque: niveauRisque(mesures),
    moyenne: mesures.moyenne ?? 0, presence: mesures.presence ?? 100,
  };
}
