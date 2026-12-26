# EduPredict · Entraînement et évaluation

## Utiliser FastAPI depuis EduPredict

Le modèle déjà enregistré suffit pour utiliser l’application. Depuis la racine sous Windows, installer les dépendances puis lancer le service local.

```powershell
py -3.13 -m pip install -r src/IA/requirements.txt
npm run ia
```

Dans un deuxième terminal, lancer `npx expo start`. Le serveur répond sur [GET /health](http://127.0.0.1:8000/health) et [documente POST /predict](http://127.0.0.1:8000/docs). Le recharger après chaque nouvel entraînement. Pour vérifier le contrat HTTP, exécuter `py -3.13 -m unittest src.IA.test_api`.

- Dans **Risques**, ouvrir un étudiant et choisir **Essayer la prédiction IA**.
- Dans **Firebase → Prédictions**, calculer les risques puis utiliser le même bouton sur la fiche souhaitée.
- Seuls la moyenne sur 20 et le taux de présence en pourcentage sont transmis à la demande. Une entrée manquante vaut `null`. Le modèle restitue deux probabilités entre 0 et 1. Les deux entrées manquantes donnent une erreur HTTP 422.
- L’IA reste expérimentale. Les alertes sont calculées indépendamment du service Python. L’API ne lit ni Firebase ni SQLite et ne conserve pas les scores.

Par défaut FastAPI écoute uniquement sur le PC et autorise les origines web locales des ports 8081 et 8082. Pour un téléphone sur un réseau privé de test, lancer à la place `py -3.13 -m uvicorn src.IA.api:app --host <IP_PRIVEE_DU_PC> --port 8000`, définir `EXPO_PUBLIC_IA_URL=http://<IP_PRIVEE_DU_PC>:8000` dans `.env.local` puis recharger Expo. Pour un autre domaine web, définir `EDUPREDICT_ORIGINS` côté Python avec les origines complètes séparées par des virgules. Le service de démonstration ne vérifie pas de jeton utilisateur. Ne pas l’exposer publiquement. Prévoir authentification et HTTPS pour une mise en ligne.

[**Ouvrir le notebook d’entraînement**](entrainer.ipynb) · [Tester un profil fictif](predire.ipynb) · [Consulter les métriques](resultats/comparaison.csv)

Le notebook utilise la note antérieure et le taux de présence pour estimer la réussite finale (`Passed = Yes`). Il regroupe le contrôle du CSV, les graphiques Matplotlib et Seaborn, la comparaison et l’enregistrement du candidat.

## Exécuter dans VS Code

Depuis la racine du projet, installer les dépendances dans l’environnement Python 3.13 utilisé par le noyau.

```powershell
py -3.13 -m pip install -r src/IA/requirements.txt
```

1. Ouvrir [entrainer.ipynb](entrainer.ipynb) avec l’extension Jupyter et choisir le noyau Python 3.13 correspondant.
2. Redémarrer le noyau puis exécuter toutes les cellules dans l’ordre. Chaque modèle affiche son évaluation sur la validation immédiatement après l’entraînement.
3. Ouvrir [predire.ipynb](predire.ipynb) pour tester le modèle enregistré. Modifier les valeurs de la section 2 et relancer les cellules suivantes. Le mode `demo = True` est réservé aux essais pédagogiques.

Le dossier courant peut être la racine du projet ou `src/IA`. Les graphiques restent intégrés au notebook. Chaque exécution complète remplace trois fichiers générés, [le modèle](modeles/candidat.joblib), [la sélection](resultats/selection.json) et [le tableau comparatif](resultats/comparaison.csv).

## Données et répartition

Sur les 40 000 dossiers du [CSV source](Dataset/student_performance_prediction.csv), 2 000 n’ont pas de résultat final et 359 autres n’ont ni note ni assiduité utilisable. Le découpage se fait en mémoire avec la graine 42. Deux tirages stratifiés préservent la proportion des classes. Les contrôles vérifient que chacun des 37 641 étudiants retenus apparaît dans un seul groupe.

| Groupe | Effectif | Échecs | Réussites | Taux de réussite |
|---|---:|---:|---:|---:|
| Apprentissage · 70 % | 26 348 | 13 178 | 13 170 | 49,98 % |
| Validation · 10 % | 3 764 | 1 882 | 1 882 | 50,00 % |
| Test · 20 % | 7 529 | 3 765 | 3 764 | 49,99 % |

Les classes sont déjà équilibrées. Aucun suréchantillonnage n’est nécessaire. La recherche de réglages utilise cinq plis stratifiés à l’intérieur de l’apprentissage. Dans chaque pli, seules les observations d’apprentissage servent à calculer les médianes et les paramètres de standardisation.

Le notebook compare la régression logistique, KNN, le SVM linéaire calibré et la forêt aléatoire. Le choix repose sur l’AUC ROC de validation, puis le score de Brier en cas d’égalité. Le test conserve les mêmes étudiants que lors de l’expérience précédente et ne participe pas au classement.

## Interprétation

La **forêt aléatoire** arrive en tête en validation avec une AUC de 0,5129. Sur le test, son AUC atteint 0,5008 avec un intervalle de confiance à 95 % de 0,4871 à 0,5130. Au seuil de 50 %, elle reconnaît 1 616 des 3 764 réussites et 2 172 des 3 765 échecs. Son exactitude est de 50,31 %.

**Aucun avantage fiable sur le hasard n’est établi.** Le candidat sert uniquement à la démonstration. Avant tout usage individuel, vérifier la construction de la cible et évaluer sur une nouvelle promotion avec des données datées.

La démonstration suppose que la moyenne des notes sur 20 multipliée par 5 correspond à la note du CSV. Un retard compte pour une demi-présence. Une donnée inconnue reste manquante.
