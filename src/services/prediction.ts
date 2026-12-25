import { indicateursParEtudiant } from './indicateurs';
import { etudiants, notes, presences, type Etudiant } from '@/db/edupredict.crud';

// Score pédagogique par tranche de risque, sans calibration statistique.
export function estimerRisque(student: Pick<Etudiant, 'risque' | 'moyenne' | 'presence'>, avecNotes: boolean, avecAppel = true) {
  const { risque, moyenne, presence } = student;
  const niveau = risque === 'Élevé' ? 'eleve' : risque === 'Modéré' ? 'moyen' : 'faible';
  const [min, max] = niveau === 'eleve' ? [45, 92] : niveau === 'moyen' ? [25, 44] : [4, 24];
  const deficit = avecNotes ? Math.max(0, 10 - moyenne) / 10 : 0;
  const probability = Math.round(min + (max - min) * (deficit + 1 - presence / 100) / 2);
  const facteurs = [
    !avecAppel ? 'Aucun appel' : presence < 75 ? 'Présence faible' : 'Présence stable',
    !avecNotes ? 'Aucune note' : moyenne < 11 ? 'Moyenne faible' : 'Moyenne correcte',
  ];
  return { probability, facteurs, niveau } as const;
}

export function calculerPredictions() {
  const mesures = indicateursParEtudiant(notes, presences);
  return etudiants.map(student => {
    const valeurs = mesures(student.id);
    return {
      ...student, mesures: valeurs,
      ...estimerRisque(student, valeurs.moyenne !== null, valeurs.presence !== null),
    };
  }).sort((a, b) => b.probability - a.probability);
}

