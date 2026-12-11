import express from 'express';
import { openDatabase } from './db/database.js';

const app = express();
const port = 3000;
const db = openDatabase();

app.use(express.json());

const profileQuery = `
  SELECT profiles.*, games.name AS game
  FROM profiles
  JOIN games ON profiles.game_id = games.id
`;

app.get('/api/health', (req, res) => {
  res.json({ message: 'SquadLink API is online.' });
});

app.get('/api/games', (req, res) => {
  res.json(db.prepare('SELECT id, name FROM games ORDER BY name').all());
});

app.get('/api/profiles', (req, res) => {
  res.json(db.prepare(profileQuery + ' ORDER BY profiles.id DESC').all());
});

function validateProfile(body) {
  const limits = { gamer_tag: 40, game: 100, rank: 40, platform: 30, playstyle: 30, description: 300 };
  const profile = {};
  for (const [field, max] of Object.entries(limits)) {
    if (typeof body?.[field] !== 'string' || !body[field].trim() || body[field].trim().length > max) {
      return { error: field + ' is required and must be at most ' + max + ' characters.' };
    }
    profile[field] = body[field].trim();
  }

  if (body.discord != null && (typeof body.discord !== 'string' || body.discord.trim().length > 40)) {
    return { error: 'Discord username must be at most 40 characters.' };
  }
  profile.discord = (body.discord || '').trim();

  if (!['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'Mobile'].includes(profile.platform)) {
    return { error: 'Choose a valid platform.' };
  }
  if (!['Competitive', 'Casual', 'Ranked', 'Practice'].includes(profile.playstyle)) {
    return { error: 'Choose a valid playstyle.' };
  }
  const game = db.prepare('SELECT id FROM games WHERE name = ?').get(profile.game);
  if (!game) return { error: 'Choose a valid game.' };
  profile.game_id = game.id;
  return { profile };
}

app.post('/api/profiles', (req, res) => {
  const result = validateProfile(req.body);
  if (result.error) return res.status(400).json({ error: result.error });
  const p = result.profile;
  const saved = db.prepare(`
    INSERT INTO profiles (gamer_tag, game_id, rank, platform, playstyle, discord, description)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(p.gamer_tag, p.game_id, p.rank, p.platform, p.playstyle, p.discord, p.description);
  const profile = db.prepare(profileQuery + ' WHERE profiles.id = ?').get(saved.lastInsertRowid);
  res.status(201).json(profile);
});

function readId(req, res) {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ error: 'Invalid profile ID.' });
    return null;
  }
  return id;
}

app.put('/api/profiles/:id', (req, res) => {
  const id = readId(req, res);
  if (id === null) return;
  const result = validateProfile(req.body);
  if (result.error) return res.status(400).json({ error: result.error });
  const p = result.profile;
  const updated = db.prepare(`
    UPDATE profiles SET gamer_tag = ?, game_id = ?, rank = ?, platform = ?,
      playstyle = ?, discord = ?, description = ? WHERE id = ?
  `).run(p.gamer_tag, p.game_id, p.rank, p.platform, p.playstyle, p.discord, p.description, id);
  if (!updated.changes) return res.status(404).json({ error: 'Player listing not found.' });
  res.json(db.prepare(profileQuery + ' WHERE profiles.id = ?').get(id));
});

app.delete('/api/profiles/:id', (req, res) => {
  const id = readId(req, res);
  if (id === null) return;
  const deleted = db.prepare('DELETE FROM profiles WHERE id = ?').run(id);
  if (!deleted.changes) return res.status(404).json({ error: 'Player listing not found.' });
  res.json({ message: 'Player listing deleted.' });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Keep error responses readable instead of exposing internal server details.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

app.listen(port, '127.0.0.1', () => {
  console.log('SquadLink API running at http://localhost:' + port);
});
