import { create } from "zustand";

import { getAllBreeds, getBreedById, getGroups } from "@/api/breedsApi";
import Strings from "@/constants/strings";
import {
  getCachedBreedById,
  loadCachedData,
  saveBreeds,
  saveGroups,
  saveSingleBreed,
  saveSyncMeta,
} from "@/db/breedDb";
import type { BreedItem, GroupItem } from "@/types/breed";
import { prefetchListThumbnails } from "@/utils/imageCache";

export interface SyncProgress {
  loadedPages: number;
  totalPages: number;
}

interface BreedStoreState {
  breedsById: Record<string, BreedItem>; // Normalized map of breed ID -> BreedItem
  breedIds: string[]; // Breed IDs sorted by name, used to render lists
  groupsById: Record<string, GroupItem>; // Normalized map of group ID -> GroupItem
  groupIds: string[]; // Group IDs sorted by name, used for section headers and chips
  hydrated: boolean; // True once the SQLite cache has been loaded on startup
  isSyncing: boolean; // True during an active API fetch
  isOffline: boolean; // Updated by the NetInfo listener
  lastSyncedAt: number | null; // Timestamp (ms) of the last sync that saved fresh breeds
  syncError: string | null; // Error message shown in SyncStatusBanner
  syncProgress: SyncProgress | null; // Page progress while merging the 6 API pages
  hydrateFromDb: () => Promise<void>;
  syncFromApi: () => Promise<void>;
  refreshSingleBreed: (id: string) => Promise<void>;
  setIsOffline: (offline: boolean) => void;
}

type Named = { id: string; attributes: { name: string } };

// Sort items by name and build a lookup map + sorted IDs array
function sortAndIndex<T extends Named>(
  list: T[],
): { byId: Record<string, T>; ids: string[] } {
  const sorted = [...list].sort((a, b) =>
    a?.attributes?.name?.localeCompare(b?.attributes?.name),
  );
  const byId: Record<string, T> = {};
  const ids: string[] = [];

  for (const item of sorted) {
    byId[item?.id] = item;
    ids?.push(item?.id);
  }
  return { byId, ids };
}

// Merge fresh breeds into the existing map. Only re-sorts when a new ID appears
// or a name changes, so opening a detail screen doesn't rebuild the list order.
function mergeBreeds(
  breedsById: Record<string, BreedItem>,
  breedIds: string[],
  freshBreeds: BreedItem[],
): { breedsById: Record<string, BreedItem>; breedIds: string[] } {
  const merged = { ...breedsById };
  let needsResort = false;

  for (const breed of freshBreeds) {
    const existing = merged[breed?.id];
    if (!existing || existing?.attributes?.name !== breed?.attributes?.name) {
      needsResort = true;
    }
    merged[breed?.id] = breed;
  }

  if (!needsResort) {
    return { breedsById: merged, breedIds };
  }

  const resorted = sortAndIndex(Object.values(merged));
  return { breedsById: resorted?.byId, breedIds: resorted?.ids };
}

function toErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error?.message ? error?.message : fallback;
}

export const useBreedStore = create<BreedStoreState>((set, get) => ({
  breedsById: {},
  breedIds: [],
  groupsById: {},
  groupIds: [],
  hydrated: false,
  isSyncing: false,
  isOffline: false,
  lastSyncedAt: null,
  syncError: null,
  syncProgress: null,

  setIsOffline: (offline) => {
    set({ isOffline: offline });
  },

  // Step 1 on app start: load saved breeds and groups from SQLite
  hydrateFromDb: async () => {
    if (get()?.hydrated) return;
    try {
      const cached = await loadCachedData();
      const breeds = sortAndIndex(cached?.breeds);
      const groups = sortAndIndex(cached?.groups);

      set({
        breedsById: breeds?.byId,
        breedIds: breeds?.ids,
        groupsById: groups?.byId,
        groupIds: groups?.ids,
        lastSyncedAt: cached?.lastSyncedAt,
        syncError: cached?.lastError,
      });
    } catch {
      // A broken cache should never block the app: fall through to an API sync.
    } finally {
      set({ hydrated: true });
    }
  },

  // Fetch groups and all breed pages from the API, then save into SQLite
  syncFromApi: async () => {
    if (get()?.isSyncing) return;
    if (get()?.isOffline) {
      set({ syncError: Strings.OFFLINE_SYNC_SKIPPED });
      return;
    }

    set({ isSyncing: true, syncError: null, syncProgress: null });

    const errors: string[] = [];
    let breedsSaved = false;

    try {
      // 1. Groups (used for section headers and filter chips)
      try {
        const freshGroups = await getGroups();
        await saveGroups(freshGroups);
        const groups = sortAndIndex(freshGroups);
        set({ groupsById: groups?.byId, groupIds: groups?.ids });
      } catch {
        errors?.push(Strings.SYNC_GROUPS_FAILED);
      }

      // 2. All breed pages, merged into one dataset
      try {
        const { breeds: freshBreeds, failedPages } = await getAllBreeds(
          (loadedPages, totalPages) => {
            set({ syncProgress: { loadedPages, totalPages } });
          },
        );

        if (freshBreeds?.length > 0) {
          await saveBreeds(freshBreeds);
          const { breedsById, breedIds } = get();
          set(mergeBreeds(breedsById, breedIds, freshBreeds));
          breedsSaved = true;
          prefetchListThumbnails(freshBreeds);
        }

        if (failedPages?.length > 0) {
          errors?.push(Strings.syncPagesFailed(failedPages));
        }
      } catch (error: unknown) {
        errors?.push(toErrorMessage(error, Strings.SYNC_BREEDS_FAILED));
      }

      // 3. Persist sync status. Any freshly saved breeds count as a sync, so
      // "Last synced" stays honest even when one page failed.
      const syncError =
        errors?.length > 0 ? Strings.partialSyncError(errors) : null;
      const lastSyncedAt = breedsSaved ? Date.now() : get()?.lastSyncedAt;

      set({ syncError, lastSyncedAt });
      await saveSyncMeta(breedsSaved ? lastSyncedAt : null, syncError);
    } catch (error: unknown) {
      // Saving sync metadata failed; keep the UI usable and show why.
      set({ syncError: toErrorMessage(error, Strings.SYNC_BREEDS_FAILED) });
    } finally {
      // Always release the lock, otherwise every later sync is skipped.
      set({ isSyncing: false, syncProgress: null });
    }
  },

  // Refresh a single breed when the user opens the details screen
  refreshSingleBreed: async (id) => {
    if (!get()?.breedsById[id]) {
      const cached = await getCachedBreedById(id);
      if (cached) {
        const { breedsById, breedIds } = get();
        set(mergeBreeds(breedsById, breedIds, [cached]));
      }
    }

    if (get()?.isOffline) return;

    try {
      const fresh = await getBreedById(id);
      await saveSingleBreed(fresh);
      const { breedsById, breedIds } = get();
      set(mergeBreeds(breedsById, breedIds, [fresh]));
    } catch {
      // Keep the cached breed visible if the detail refresh fails.
    }
  },
}));
