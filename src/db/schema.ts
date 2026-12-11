export const DB_NAME = 'tripare_dogs.db';

export const CREATE_TABLES_SQL = `
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS breeds (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    group_id TEXT,
    coat_length TEXT,
    hypoallergenic INTEGER,
    avg_weight_kg REAL,
    payload_json TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_breeds_group_id ON breeds(group_id);
  CREATE INDEX IF NOT EXISTS idx_breeds_coat_length ON breeds(coat_length);
  CREATE INDEX IF NOT EXISTS idx_breeds_hypoallergenic ON breeds(hypoallergenic);
  CREATE INDEX IF NOT EXISTS idx_breeds_name ON breeds(name);

  CREATE TABLE IF NOT EXISTS sync_meta (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
`;
