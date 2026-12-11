import { openDatabase } from './database.js';

const games = ['Black Ops III', 'Warzone', 'Brawlhalla', 'Mortal Kombat', 'Fortnite', 'PUBG', 'Valorant', 'Rocket League', 'Rainbow Six Siege', 'Apex Legends'];
const db = openDatabase();
const insert = db.prepare('INSERT OR IGNORE INTO games (name) VALUES (?)');
try {
  db.exec('BEGIN');
  for (const game of games) insert.run(game);
  db.exec('COMMIT');
  const result = db.prepare('SELECT COUNT(*) AS total FROM games').get();
  console.log('Database ready! Games available: ' + result.total);
} catch (error) {
  db.exec('ROLLBACK');
  throw error;
} finally {
  db.close();
}
