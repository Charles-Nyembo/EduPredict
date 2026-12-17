import { etudiants } from './donnees';

export function calculerPredictions() {
  return etudiants.map(etudiant => {
    const presenceFactor = (100 - etudiant.presence) * 0.09;
    const gradeFactor = Math.max(0, 10 - etudiant.moyenne) * 0.8;
    const probability = Math.max(4, Math.min(92, Math.round(8 + presenceFactor + gradeFactor)));
    const facteurs = [etudiant.presence < 70 ? 'Présence faible' : 'Présence stable', etudiant.moyenne < 10 ? 'Moyenne faible' : 'Moyenne correcte'];
    return { ...etudiant, probability, facteurs };
  }).sort((a, b) => b.probability - a.probability);
}
