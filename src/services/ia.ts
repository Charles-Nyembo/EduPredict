import type { Indicateurs } from './indicateurs';

const url = (process.env.EXPO_PUBLIC_IA_URL?.trim() || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export type ScoreIA = {
  modele: string;
  probabilite_reussite: number;
  probabilite_echec: number;
  signal_confirme: boolean;
};

export async function predireIA({ moyenne, presence }: Indicateurs, signal: AbortSignal): Promise<ScoreIA> {
  if (moyenne === null && presence === null) throw new Error('Aucune note ni présence disponible.');
  const response = await fetch(`${url}/predict`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ moyenne, presence }), signal,
  });
  if (!response.ok) throw new Error(`Erreur FastAPI (${response.status}).`);
  const score: ScoreIA = await response.json();
  const valeurs = [score.probabilite_reussite, score.probabilite_echec];
  if (typeof score.modele !== 'string' || typeof score.signal_confirme !== 'boolean'
    || !valeurs.every(v => Number.isFinite(v) && v >= 0 && v <= 1)
    || Math.abs(valeurs[0] + valeurs[1] - 1) > 0.00001) throw new Error('Réponse IA invalide.');
  return score;
}
