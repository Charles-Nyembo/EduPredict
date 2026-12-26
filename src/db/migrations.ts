import type { SQLiteDatabase } from 'expo-sqlite';
import { initialiserCrud } from '@/db/edupredict.crud';

export const NOM_BASE = 'edupredict.db';

export async function runMigrations(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS promotions (
      id TEXT PRIMARY KEY NOT NULL,
      nom TEXT NOT NULL UNIQUE,
      annee TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cours (
      id TEXT PRIMARY KEY NOT NULL,
      nom TEXT NOT NULL,
      credits INTEGER NOT NULL CHECK (credits > 0),
      promotion_id TEXT NOT NULL,
      FOREIGN KEY (promotion_id) REFERENCES promotions(id)
    );
    CREATE TABLE IF NOT EXISTS etudiants (
      id TEXT PRIMARY KEY NOT NULL,
      matricule TEXT NOT NULL UNIQUE,
      nom TEXT NOT NULL,
      prenom TEXT NOT NULL,
      sexe TEXT NOT NULL CHECK (sexe IN ('M', 'F')),
      promotion_id TEXT NOT NULL,
      FOREIGN KEY (promotion_id) REFERENCES promotions(id)
    );
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL,
      valeur REAL NOT NULL CHECK (valeur BETWEEN 0 AND 20),
      date TEXT NOT NULL,
      etudiant_id TEXT NOT NULL,
      cours_id TEXT NOT NULL,
      FOREIGN KEY (etudiant_id) REFERENCES etudiants(id) ON DELETE CASCADE,
      FOREIGN KEY (cours_id) REFERENCES cours(id)
    );
    CREATE TABLE IF NOT EXISTS presences (
      id TEXT PRIMARY KEY NOT NULL,
      date TEXT NOT NULL,
      present TEXT NOT NULL CHECK (present IN ('Présent', 'Absent', 'Retard')),
      etudiant_id TEXT NOT NULL,
      cours_id TEXT NOT NULL,
      UNIQUE (etudiant_id, cours_id, date),
      FOREIGN KEY (etudiant_id) REFERENCES etudiants(id) ON DELETE CASCADE,
      FOREIGN KEY (cours_id) REFERENCES cours(id)
    );
    CREATE TABLE IF NOT EXISTS predictions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      probabilite_echec REAL NOT NULL CHECK (probabilite_echec BETWEEN 0 AND 1),
      niveau TEXT NOT NULL CHECK (niveau IN ('faible', 'moyen', 'eleve')),
      facteurs TEXT,
      date TEXT NOT NULL,
      etudiant_id TEXT NOT NULL,
      FOREIGN KEY (etudiant_id) REFERENCES etudiants(id) ON DELETE CASCADE
    );
  `);
  // Mise Ã  niveau des anciennes bases SQLite sans supprimer leurs donnÃ©es.
  const coursColumns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(cours)');
  if (!coursColumns.some(column => column.name === 'credits')) {
    await db.execAsync('ALTER TABLE cours ADD COLUMN credits INTEGER NOT NULL DEFAULT 1 CHECK (credits > 0)');
    if (coursColumns.some(column => column.name === 'coefficient')) {
      await db.execAsync('UPDATE cours SET credits = coefficient WHERE coefficient > 0');
    }
  }
  const studentColumns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(etudiants)');
  if (!studentColumns.some(column => column.name === 'sexe')) {
    await db.execAsync("ALTER TABLE etudiants ADD COLUMN sexe TEXT NOT NULL DEFAULT 'M' CHECK (sexe IN ('M', 'F'))");
  }
  // Les anciennes versions contenaient des colonnes obligatoires supplémentaires.
  // Reconstruire ces deux tables garde les références (notes/présences) et enlève ces colonnes.
  const currentCourseColumns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(cours)');
  if (currentCourseColumns.some(column => !['id', 'nom', 'credits', 'promotion_id'].includes(column.name))) {
    await db.execAsync(`PRAGMA foreign_keys = OFF; BEGIN;
      CREATE TABLE cours_new (id TEXT PRIMARY KEY NOT NULL, nom TEXT NOT NULL, credits INTEGER NOT NULL CHECK (credits > 0), promotion_id TEXT NOT NULL, FOREIGN KEY (promotion_id) REFERENCES promotions(id));
      INSERT INTO cours_new (id, nom, credits, promotion_id) SELECT id, nom, credits, promotion_id FROM cours;
      DROP TABLE cours;
      ALTER TABLE cours_new RENAME TO cours;
      COMMIT; PRAGMA foreign_keys = ON;`);
  }
  const currentStudentColumns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(etudiants)');
  if (currentStudentColumns.some(column => !['id', 'matricule', 'nom', 'prenom', 'sexe', 'promotion_id'].includes(column.name))) {
    await db.execAsync(`PRAGMA foreign_keys = OFF; BEGIN;
      CREATE TABLE etudiants_new (id TEXT PRIMARY KEY NOT NULL, matricule TEXT NOT NULL UNIQUE, nom TEXT NOT NULL, prenom TEXT NOT NULL, sexe TEXT NOT NULL CHECK (sexe IN ('M', 'F')), promotion_id TEXT NOT NULL, FOREIGN KEY (promotion_id) REFERENCES promotions(id));
      INSERT INTO etudiants_new (id, matricule, nom, prenom, sexe, promotion_id) SELECT id, matricule, nom, prenom, sexe, promotion_id FROM etudiants;
      DROP TABLE etudiants;
      ALTER TABLE etudiants_new RENAME TO etudiants;
      COMMIT; PRAGMA foreign_keys = ON;`);
  }
  initialiserCrud(db);
}

