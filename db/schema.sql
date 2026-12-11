CREATE TABLE IF NOT EXISTS games (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS profiles (
  id INTEGER PRIMARY KEY,
  gamer_tag TEXT NOT NULL CHECK(length(trim(gamer_tag)) BETWEEN 1 AND 40),
  game_id INTEGER NOT NULL REFERENCES games(id),
  rank TEXT NOT NULL CHECK(length(trim(rank)) BETWEEN 1 AND 40),
  platform TEXT NOT NULL CHECK(platform IN ('PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'Mobile')),
  playstyle TEXT NOT NULL CHECK(playstyle IN ('Competitive', 'Casual', 'Ranked', 'Practice')),
  discord TEXT NOT NULL DEFAULT '' CHECK(length(discord) <= 40),
  description TEXT NOT NULL CHECK(length(trim(description)) BETWEEN 1 AND 300),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS profiles_game_idx ON profiles(game_id);
