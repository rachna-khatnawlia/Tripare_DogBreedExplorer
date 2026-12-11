import * as SQLite from 'expo-sqlite';

import { parseBreedItem } from '@/api/guards';
import { CREATE_TABLES_SQL, DB_NAME } from '@/db/schema';
import type { BreedItem, GroupItem } from '@/types/breed';
import { getAverageWeightKg, getBreedGroupId } from '@/utils/breedFilters';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db?.execAsync(CREATE_TABLES_SQL);
      return db;
    })();
  }
  return dbPromise;
}

function parseStoredBreed(payloadJson: string): BreedItem | null {
  try {
    const parsed: unknown = JSON.parse(payloadJson);
    return parseBreedItem(parsed);
  } catch {
    return null;
  }
}

export async function saveGroups(groups: GroupItem[]): Promise<void> {
  if (groups?.length === 0) return;
  const db = await getDb();
  const now = Date.now();

  await db?.withExclusiveTransactionAsync(async (txn) => {
    for (const group of groups) {
      await txn?.runAsync(
        'INSERT OR REPLACE INTO groups (id, name, updated_at) VALUES (?, ?, ?)',
        [group?.id, group?.attributes?.name, now]
      );
    }
  });
}

export async function saveBreeds(breeds: BreedItem[]): Promise<void> {
  if (breeds?.length === 0) return;
  const db = await getDb();
  const now = Date.now();

  await db?.withExclusiveTransactionAsync(async (txn) => {
    // One prepared statement reused for every row is much cheaper than 283 parses.
    const insert = await txn?.prepareAsync(
      `INSERT OR REPLACE INTO breeds (
        id, name, group_id, coat_length, hypoallergenic, avg_weight_kg, payload_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    try {
      for (const breed of breeds) {
        const { hypoallergenic } = breed?.attributes;
        await insert?.executeAsync([
          breed?.id,
          breed?.attributes?.name,
          getBreedGroupId(breed),
          breed?.attributes?.coat?.length ?? null,
          hypoallergenic === undefined ? null : Number(hypoallergenic),
          getAverageWeightKg(breed),
          JSON.stringify(breed),
          now,
        ]);
      }
    } finally {
      await insert?.finalizeAsync();
    }
  });
}

export async function saveSingleBreed(breed: BreedItem): Promise<void> {
  await saveBreeds([breed]);
}

export async function saveSyncMeta(
  lastSyncedAt: number | null,
  lastError: string | null
): Promise<void> {
  const db = await getDb();

  await db?.withExclusiveTransactionAsync(async (txn) => {
    if (lastSyncedAt !== null) {
      await txn?.runAsync(
        'INSERT OR REPLACE INTO sync_meta (key, value) VALUES (?, ?)',
        ['last_synced_at', String(lastSyncedAt)]
      );
    }
    await txn?.runAsync(
      'INSERT OR REPLACE INTO sync_meta (key, value) VALUES (?, ?)',
      ['last_error', lastError ?? '']
    );
  });
}

export interface CachedDataResult {
  breeds: BreedItem[];
  groups: GroupItem[];
  lastSyncedAt: number | null;
  lastError: string | null;
}

export async function loadCachedData(): Promise<CachedDataResult> {
  const db = await getDb();

  const groupRows = await db?.getAllAsync<{ id: string; name: string }>(
    'SELECT id, name FROM groups ORDER BY name ASC'
  );
  const groups: GroupItem[] = groupRows?.map((row) => ({
    id: row?.id,
    type: 'group',
    attributes: { name: row?.name },
  }));

  const breedRows = await db?.getAllAsync<{ payload_json: string }>(
    'SELECT payload_json FROM breeds ORDER BY name ASC'
  );
  const breeds: BreedItem[] = [];
  for (const row of breedRows) {
    const parsed = parseStoredBreed(row?.payload_json);
    if (parsed) breeds?.push(parsed);
  }

  const metaRows = await db?.getAllAsync<{ key: string; value: string }>(
    'SELECT key, value FROM sync_meta'
  );
  let lastSyncedAt: number | null = null;
  let lastError: string | null = null;
  for (const row of metaRows) {
    if (row?.key === 'last_synced_at') {
      const ts = Number(row?.value);
      if (Number.isFinite(ts) && ts > 0) {
        lastSyncedAt = ts;
      }
    } else if (row?.key === 'last_error' && row?.value?.length > 0) {
      lastError = row?.value;
    }
  }

  return { breeds, groups, lastSyncedAt, lastError };
}

export async function getCachedBreedById(
  id: string
): Promise<BreedItem | null> {
  const db = await getDb();
  const row = await db?.getFirstAsync<{ payload_json: string }>(
    'SELECT payload_json FROM breeds WHERE id = ?',
    [id]
  );
  if (!row) return null;
  return parseStoredBreed(row?.payload_json);
}
