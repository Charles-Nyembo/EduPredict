# EduPredict

Application Expo / React Native de préduction des reussites des étudiants en fonction des cours, des notes, des présences. Les données sont conservées en mémoire pendant l’exécution.

## Démarrer l’application

```bash
npm install
npx expo start
```

Pour lancer la version Web :

```bash
npx expo start --web
```

## Captures des écrans

Les captures ci-dessous montrent les dix écrans demandés. Les fiches et résultats utilisent les données de démonstration actuelles.

| Écran | Capture |
| --- | --- |
| Accueil — statistiques | ![Accueil — statistiques](docs/screenshots/01-accueil.png) |
| Étudiants — liste, recherche et filtres | ![Étudiants — liste](docs/screenshots/02-etudiants.png) |
| Étudiants — fiche |  ![Fiche étudiant](docs/screenshots/03-fiche-etudiant.png)|
| Étudiants — formulaire | ![Formulaire étudiant](docs/screenshots/04-formulaire-etudiant.png) |
| Cours — liste | ![Liste des cours](docs/screenshots/05-cours.png) |
| Cours — détail | ![Détail du cours](docs/screenshots/06-detail-cours.png) |
| Notes — saisie | ![Saisie des notes](docs/screenshots/07-notes.png) |
| Présences — appel | ![Appel des présences](docs/screenshots/08-appel.png) |
| Prédictions — historique | ![Historique des risques](docs/screenshots/09-historique-risques.png) |
| Prédictions — résultat | ![Résultat de prédiction](docs/screenshots/10-resultat-risque.png) |

## Organisation

- `src/app/` contient les routes et écrans Expo Router.
- `src/services/donnees.ts` contient les données de démonstration et les opérations en mémoire.
- `src/services/prediction.ts` calcule l’estimation simulée du risque.
- `src/components/` contient les composants d’interface réutilisables.
