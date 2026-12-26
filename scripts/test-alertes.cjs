// Tests d'intégration réservés à l'émulateur local et à un projet fictif.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const { initializeApp, deleteApp } = require('firebase/app');
const { connectDatabaseEmulator, getDatabase, get, ref, set } = require('firebase/database');

const namespace = 'demo-edupredict';
const port = 9102;
const app = initializeApp({ projectId: namespace, databaseURL: 'https://' + namespace + '.firebaseio.com' });
const db = getDatabase(app);
connectDatabaseEmulator(db, '127.0.0.1', port, {
  mockUserToken: { sub: 'enseignant-test', firebase: { sign_in_provider: 'password', identities: {} } },
});

// Utiliser les modules de l'application sans démarrer Expo ni le vrai client Firebase.
function charger(path, dependances = {}) {
  const source = fs.readFileSync(path, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  const importer = nom => dependances[nom] ?? require(nom);
  new Function('exports', 'require', outputText)(exports, importer);
  return exports;
}

async function verifier() {
  const url = 'http://127.0.0.1:' + port;
  const rules = await fetch(url + '/.settings/rules.json?ns=' + namespace, {
    method: 'PUT', headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: fs.readFileSync('database.rules.json', 'utf8'),
  });
  assert.equal(rules.ok, true, await rules.text());
  const anonyme = await fetch(url + '/alertes.json?ns=' + namespace);
  assert.equal(anonyme.status, 401);
  // Seul l'administrateur de l'émulateur peut inscrire un enseignant.
  const cheminRole = 'enseignants/enseignant-test';
  const inscrit = await fetch(url + '/' + cheminRole + '.json?ns=' + namespace, {
    method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: 'true',
  });
  assert.equal(inscrit.ok, true, await inscrit.text());
  await assert.rejects(set(ref(db, cheminRole), true));
  await set(ref(db, 'users/enseignant-test'), { profil: 'test' });
  await assert.rejects(get(ref(db, 'users/autre-compte')));
  const autreApp = initializeApp(app.options, 'non-autorise');
  try {
    const autre = getDatabase(autreApp);
    connectDatabaseEmulator(autre, '127.0.0.1', port, {
      mockUserToken: { sub: 'autre-compte', firebase: { sign_in_provider: 'google.com', identities: {} } },
    });
    await assert.rejects(get(ref(autre, 'alertes')));
    await assert.rejects(set(ref(autre, 'alertes/test-1'), null));
    await assert.rejects(set(ref(autre, 'enseignants/autre-compte'), true));
  } finally { await deleteApp(autreApp); }

  const alertes = charger('src/db/alertes_realtime.ts', { '@/db/config_firebase': { realtimeDatabase: db } });
  const { indicateursParEtudiant, avecRisque } = charger('src/services/indicateurs.ts');
  const eleve = { id: 'test-1', nom: 'Étudiant', prenom: 'Test' };
  const id = eleve.id;
  const etat = () => get(ref(db, 'alertes/' + id)).then(snapshot => snapshot.val());
  const signaler = alertes.enregistrerAlerteSiRisqueEleve;
  const donnees = indicateursParEtudiant([{ etudiantId: id, valeur: 8 }],
    ['Absent', 'Retard'].map(statut => ({ etudiantId: id, statut })));
  assert.deepEqual(donnees(id), { moyenne: 8, presence: 25 });
  assert.deepEqual(donnees('vide'), { moyenne: null, presence: null });
  const risque = avecRisque(eleve, donnees(id));
  assert.equal(risque.risque, 'Élevé');
  await alertes.supprimerAlerte(id);
  await assert.rejects(set(ref(db, 'alertes/' + id), { niveau: 'Élevé' }));
  let visibles;
  const stop = alertes.ecouterAlertes(items => { visibles = items; }, error => { throw error; });
  await signaler(risque);
  const initial = await etat();
  assert.equal(initial.niveau, 'Élevé');
  for (const valeur of [{ etudiantId: 'autre' }, { moyenne: -1 }, { presence: 101 },
    { cloturee: 'oui' }, { date: 'hier' }, { niveau: 'Faible' }, { extra: 1 }]) {
    await assert.rejects(set(ref(db, 'alertes/' + id), { ...initial, ...valeur }));
  }
  assert.equal(visibles.length, 1);
  await signaler({ ...risque, moyenne: 7 });
  assert.equal((await etat()).date, initial.date);
  assert.equal(visibles[0].moyenne, 7);
  await alertes.cloturerAlerte(id);
  await signaler(risque);
  assert.equal(visibles.length, 0);
  assert.equal((await etat()).cloturee, true);
  await signaler(avecRisque(eleve, { moyenne: 10, presence: 25 }));
  assert.equal(await etat(), null);
  await signaler(risque);
  assert.equal(visibles.length, 1);
  await signaler(avecRisque(eleve, { moyenne: 8, presence: 70 }));
  assert.equal(await etat(), null);

  // Parcourir le vrai CRUD SQLite sur une base en mémoire, sans modifier l'application.
  const { DatabaseSync } = require('node:sqlite');
  const local = new DatabaseSync(':memory:');
  const migrations = fs.readFileSync('src/db/migrations.ts', 'utf8');
  local.exec(migrations.split('await db.execAsync(`')[1].split('`);')[0]);
  const crud = charger('src/db/edupredict.crud.ts', { '@/db/alertes_realtime': alertes });
  crud.initialiserCrud({
    getAllSync: (sql, ...args) => local.prepare(sql).all(...args),
    getFirstSync: (sql, ...args) => local.prepare(sql).get(...args),
    runSync: (sql, ...args) => local.prepare(sql).run(...args),
  });
  const promotion = crud.ajouterPromotion('Classe test');
  const cours = crud.ajouterCours({ id: 'C', nom: 'Maths', credits: 3, promotion });
  const etudiant = crud.ajouterEtudiant({ nom: 'Test', prenom: 'Local', sexe: 'M', matricule: 'T', promotion });
  const entree = { etudiantId: etudiant.id, coursId: cours.id, date: '2026-01-01' };
  const note = crud.ajouterNote({ ...entree, valeur: 8, type: 'TP' });
  crud.enregistrerPresence({ ...entree, statut: 'Absent' });
  const attendre = () => alertes.synchroniserAlerte(etudiant.id, async () => {});
  await attendre();
  assert.equal(visibles[0].etudiantId, etudiant.id);
  crud.modifierNote(note.id, { valeur: 14 });
  await attendre();
  assert.equal(visibles.length, 0);
  crud.modifierNote(note.id, { valeur: 4 });
  await attendre();
  assert.equal(visibles.length, 1);
  crud.supprimerEtudiant(etudiant.id);
  await attendre();
  assert.equal(visibles.length, 0);
  local.close();
  stop();
  console.log('OK : règles, écoute, création, mise à jour, clôture, résolution et nouvelle alerte.');
}

const timeout = setTimeout(() => { console.error('Émulateur indisponible'); process.exit(1); }, 30000);
verifier().catch(error => { console.error(error); process.exitCode = 1; })
  .finally(async () => { clearTimeout(timeout); await deleteApp(app); });
