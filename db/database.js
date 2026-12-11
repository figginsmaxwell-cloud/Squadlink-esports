import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function openDatabase() {
  const db = new DatabaseSync(fileURLToPath(new URL('./squadlink.db', import.meta.url)));
  db.exec('PRAGMA foreign_keys = ON');
  const schema = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
  db.exec(schema);
  return db;
}
