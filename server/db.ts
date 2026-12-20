import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

export type DB = DatabaseSync

/** Opens (and if needed creates) the SQLite file. Use ':memory:' in tests. */
export function openDb(file: string): DB {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS classes (
      code TEXT PRIMARY KEY,
      teacher_key TEXT NOT NULL,
      name TEXT NOT NULL,
      grade TEXT,
      created_at INTEGER NOT NULL
    );
    -- A seat is a numbered student ID in a class. The teacher keeps the list of real names on paper;
    -- consent_at is set when the teacher has the parent's signed form. No data is stored for a seat before that.
    CREATE TABLE IF NOT EXISTS seats (
      class_code TEXT NOT NULL,
      seat INTEGER NOT NULL,
      consent_at INTEGER,
      PRIMARY KEY (class_code, seat)
    );
    CREATE TABLE IF NOT EXISTS learners (
      id TEXT PRIMARY KEY,
      nickname TEXT NOT NULL,
      class_code TEXT,
      consent_at INTEGER,
      updated_at INTEGER NOT NULL
    );
    -- One row per sync batch, not per answer, to keep writes few. answers uses the compact format in src/lib/wire.ts.
    CREATE TABLE IF NOT EXISTS syncs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      learner_id TEXT NOT NULL,
      answers TEXT NOT NULL,
      received_at INTEGER NOT NULL
    );
    -- Server-side secrets made on first run (e.g. the pepper for hashing parent emails).
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    -- Parent email confirmations waiting for a click. Deleted when used or after 7 days.
    CREATE TABLE IF NOT EXISTS email_tokens (
      token TEXT PRIMARY KEY,
      learner_id TEXT NOT NULL,
      email_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS syncs_learner ON syncs(learner_id);
    CREATE INDEX IF NOT EXISTS learners_class ON learners(class_code);
  `)
  // Older databases: add columns that came later.
  for (const sql of [
    'ALTER TABLE learners ADD COLUMN consent_at INTEGER',
    'ALTER TABLE learners ADD COLUMN perfect_tests TEXT',
    'ALTER TABLE learners ADD COLUMN seat INTEGER',
    'ALTER TABLE classes ADD COLUMN grade TEXT',
    // Short code printed on the child's sign-in card (and in its QR code).
    'ALTER TABLE learners ADD COLUMN sign_in_code TEXT',
    // Parent email, stored only as a peppered SHA-256 hash, and when the parent confirmed it.
    'ALTER TABLE learners ADD COLUMN email_hash TEXT',
    'ALTER TABLE learners ADD COLUMN email_confirmed_at INTEGER',
  ]) {
    try { db.exec(sql) } catch { /* already there */ }
  }
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS learners_code ON learners(sign_in_code)')
  db.exec('CREATE INDEX IF NOT EXISTS learners_email ON learners(email_hash)')
  return db
}
