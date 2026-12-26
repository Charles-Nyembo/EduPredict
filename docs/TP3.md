# EduPredict — mise en service du TP3

1. Dans [Authentication](https://console.firebase.google.com/project/edupredict-155a9/authentication/providers), choisir **Commencer** si nécessaire, puis activer **Adresse e-mail/Mot de passe**. Si CONFIGURATION_NOT_FOUND persiste, comparer la configuration Web du projet avec src/db/config_firebase.ts.
2. Dans la console, créer les bases Firestore (default) et Realtime Database si elles manquent, en mode verrouillé. Copier l’URL exacte de la seconde dans .env à la racine, sous EXPO_PUBLIC_FIREBASE_DATABASE_URL. Relancer Expo.
3. Publier firestore.rules dans Firestore → Règles et database.rules.json dans Realtime Database → Règles. Avec Firebase CLI connecté au projet, la commande équivalente est `firebase deploy --only firestore:rules,database --project edupredict-155a9`.
4. Créer un compte, puis ouvrir **Accueil → Firebase → Profil enseignant**. Le transfert envoie six tables par lots de 400. Les identifiants existants sont mis à jour. Les suppressions locales ne sont pas propagées. En cas d’arrêt entre deux lots, relancer le transfert. SQLite est commun aux comptes du même appareil.
5. Pour observer les alertes sur une base de démonstration, ouvrir **Firebase → Alertes** dans une deuxième session. Dans la première, créer une promotion, un cours et un étudiant, enregistrer 8/20 et une absence. Une seule alerte doit apparaître. Corriger la note à 14/20 pour la retirer. Les prédictions sont recalculées sur demande et le score est indicatif.

## Limite du modèle d’accès du TP

L’inscription par mot de passe, Google ou GitHub est ouverte. Chaque inscrit peut créer son profil enseignant dans Firestore. Realtime Database vérifie séparément que son UID figure dans la liste des enseignants autorisés. Avant tout usage avec des données réelles, prévoir aussi une validation administrative des rôles dans Firestore.

## Accueil et session

La première connexion crée automatiquement le document utilisateurs correspondant à l’identifiant Firebase. Une transaction empêche une seconde connexion d’écraser un profil existant. Avec Google et GitHub, le nom de famille peut manquer au départ. Publier la nouvelle version de firestore.rules pour prendre en charge ce cas.

Après connexion, l’accueil affiche les initiales, le lien Mon profil et la déconnexion. Les changements du profil sont enregistrés dans EduPredict. Ils ne modifient pas le compte Google ou GitHub. Une déconnexion ferme la session Firebase sur cet appareil.

## Connexion Google et GitHub

Dans [Firebase Authentication](https://console.firebase.google.com/project/edupredict-155a9/authentication/providers), activer Google et renseigner l’adresse d’assistance. Le client Web Google configuré dans EduPredict est celui de ce projet. Dans les domaines autorisés, localhost est déjà présent. Ajouter le domaine du site si nécessaire.

Dans [GitHub → Developer settings → OAuth Apps](https://github.com/settings/developers), ouvrir l’application EduPredict ou la créer.

- Utiliser l’URL du site EduPredict comme Homepage URL, ou http://localhost:8081 pour le développement.
- Utiliser exactement https://edupredict-155a9.firebaseapp.com/__/auth/handler comme Authorization callback URL.
- Cocher **Enable Device Flow** pour la connexion sur téléphone.
- Copier le **Client ID** de l’application et son **Client Secret** dans le fournisseur GitHub de Firebase. Enregistrer. Ne jamais mettre le secret dans le dépôt ni dans les variables EXPO_PUBLIC. Le mobile lit l’identifiant public via Firebase.

Publier les deux fichiers de règles mis à jour avant toute connexion sociale. Un utilisateur déjà inscrit doit reprendre son mode de connexion initial si Firebase signale un conflit. EduPredict ne fusionne pas les comptes par adresse électronique.

### Web

Relancer Metro avec **npx expo start --clear** puis ouvrir http://localhost:8081. Autoriser les fenêtres de connexion. En hébergement Web, reproduire la configuration de metro.config.js. Pour les documents avec le paramètre connexion=oauth, utiliser Cross-Origin-Opener-Policy same-origin-allow-popups sans isolation COEP. Pour les autres documents, utiliser same-origin et Cross-Origin-Embedder-Policy credentialless pour SQLite. Distinguer ces réponses dans le cache.

### Android et iOS

GitHub fonctionne par code temporaire. Confirmer le code sur github.com/login/device et revenir dans EduPredict. Aucun jeton GitHub n’est stocké par le code de l’application.

Google nécessite une compilation native avec le module Google Sign-In, indisponible dans Expo Go. Dans [Google Cloud → Clients OAuth](https://console.cloud.google.com/auth/clients?project=edupredict-155a9), utiliser le projet Firebase correspondant.

- Android — créer un client Android pour com.edupredict.app avec l’empreinte SHA-1 du certificat qui signe la compilation. Ajouter un client par certificat si plusieurs versions sont distribuées.
- iOS — créer un client iOS pour com.edupredict.app. Indiquer son identifiant public complet dans EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID avant la compilation. Le plugin Expo génère le schéma de retour à partir de cet identifiant.
- Compiler l’application avec EAS après ces réglages. En cas de modification de l’identifiant Web Google dans Firebase, reporter sa nouvelle valeur dans src/db/connexion-sociale.ts.

## Alertes et prédictions expérimentales

Le fichier [database.rules.json](../database.rules.json) conserve les droits individuels sur `/users/{uid}`. Seuls les enseignants autorisés peuvent lire la liste commune `/alertes` et écrire une alerte par étudiant. L’application ne peut pas modifier les autorisations.

1. Dans Firebase Authentication → Utilisateurs, copier l’UID du compte enseignant approuvé.
2. Dans Realtime Database → Données, ajouter sous `enseignants` une clé égale à cet UID et lui donner la valeur booléenne `true`. La chaîne de caractères `"true"` ne convient pas. Conserver les autres clés. Supprimer cette autorisation pour révoquer l’accès.
3. Dans Realtime Database → Règles, publier le fichier JSON si la version en ligne est différente. Pour déployer uniquement ces règles avec Firebase CLI, utiliser `firebase deploy --only database --project edupredict-155a9`.
4. Rouvrir l’écran des alertes après un changement d’autorisation.

Les alertes de l’application utilisent une moyenne strictement inférieure à 10/20 **et** un taux de présence strictement inférieur à 70 %. Un retard vaut une demi-présence. Sans note ou sans appel, aucun risque élevé ne peut être établi. Le [service FastAPI](../src/IA/README.md) affiche un score distinct à la demande.

Dans **Firebase → Alertes temps réel**, contrôler le statut de connexion puis utiliser **Synchroniser les alertes** pour reprendre les dossiers existants. En cas d’identifiant commun, cette action privilégie le dossier Firestore. Chaque épisode apparaît sous `/alertes/{etudiantId}`. La clôture conserve le marqueur `cloturee` jusqu’à la sortie du risque élevé. Le retour à un risque plus faible supprime le nœud et permet une nouvelle alerte ultérieure.

Pour tester sans données réelles, démarrer l’émulateur Firebase Database sur `127.0.0.1:9102` puis lancer `node scripts/test-alertes.cjs` avec Node 22. La commande utilise exclusivement le projet fictif `demo-edupredict`, applique les règles locales et vérifie les transitions avec une base SQLite en mémoire. Le refus du document incomplet est attendu.

