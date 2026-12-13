import { FRAME_COLUMNS } from './frameColumns.js'

const frameColumnDdl = FRAME_COLUMNS.map((c) => `  ${c.column} ${c.type} NOT NULL`).join(',\n')

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS files (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  fingerprint TEXT NOT NULL,
  parsed_at TEXT NOT NULL,
  status TEXT NOT NULL,
  error TEXT,
  derive_version TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS games (
  id INTEGER PRIMARY KEY,
  file_id INTEGER NOT NULL REFERENCES files(id) ON DELETE CASCADE,
  start_at TEXT,
  stage_id INTEGER NOT NULL,
  duration INTEGER NOT NULL,
  end_method TEXT NOT NULL,
  winner_port INTEGER,
  replay_version TEXT NOT NULL,
  platform TEXT,
  meta TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS players (
  game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  port INTEGER NOT NULL,
  char_id INTEGER NOT NULL,
  costume INTEGER NOT NULL,
  tag TEXT NOT NULL,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  start_stocks INTEGER NOT NULL,
  meta TEXT NOT NULL,
  PRIMARY KEY (game_id, port)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY,
  game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  start_frame INTEGER NOT NULL,
  end_frame INTEGER NOT NULL,
  by_port INTEGER,
  on_port INTEGER,
  by_char INTEGER,
  on_char INTEGER,
  move_id INTEGER,
  state_id INTEGER,
  pct REAL,
  outcome TEXT,
  x REAL,
  y REAL,
  payload TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS frames (
  game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  port INTEGER NOT NULL,
  frame INTEGER NOT NULL,
${frameColumnDdl},
  PRIMARY KEY (game_id, port, frame)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS results (
  match_id TEXT PRIMARY KEY,
  query_hash TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS characters (id INTEGER PRIMARY KEY, name TEXT NOT NULL, short_name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS moves (id INTEGER PRIMARY KEY, name TEXT NOT NULL, short_name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS action_states (id INTEGER PRIMARY KEY, name TEXT NOT NULL, option TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS stages (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS aliases (
  kind TEXT NOT NULL,
  alias TEXT NOT NULL,
  ref_id INTEGER NOT NULL,
  char_id INTEGER,
  UNIQUE (kind, alias, ref_id, char_id)
);
CREATE INDEX IF NOT EXISTS events_kind_chars ON events(kind, by_char, on_char);
CREATE INDEX IF NOT EXISTS events_game_start ON events(game_id, start_frame);
CREATE INDEX IF NOT EXISTS events_kind_move ON events(kind, move_id);
CREATE INDEX IF NOT EXISTS players_code ON players(code);
CREATE INDEX IF NOT EXISTS games_file ON games(file_id);
`
