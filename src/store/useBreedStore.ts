//import liraries
import { create } from "zustand";

import { getAllBreeds, getBreedById, getGroups } from "@/api/breedsApi";
import Strings from "@/constants/strings";
import { loadCachedData, saveBreeds, saveGroups, saveSyncMeta } from "@/db/breedDb";
import type { BreedItem, GroupItem } from "@/types/breed";
import { prefetchListThumbnails } from "@/utils/imageCache";

// Define interface
interface BreedStoreState {
  breeds: BreedItem[];
  groups: GroupItem[];
  hydrated: boolean; // db loaded
  isSyncing: boolean;
  isOffline: boolean;
  lastSyncedAt: number | null;
  syncError: string | null;
  hydrateFromDb: () => Promise<void>;
  syncFromApi: () => Promise<void>;
  refreshSingleBreed: (id: string) => Promise<void>;
  setIsOffline: (offline: boolean) => void;
}

type Named = { attributes: { name: string } };

// sort A-Z
const sortByName = <T extends Named>(list: T[]) =>
  [...list].sort((a, b) => a?.attributes?.name?.localeCompare(b?.attributes?.name));

const toErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error?.message ? error?.message : fallback;

// create a store
export const useBreedStore = create<BreedStoreState>((set, get) => {
  // add new breeds / replace old ones by id
  const upsertBreeds = (fresh: BreedItem[]) => {
    const freshIds = new Set(fresh.map((breed) => breed?.id));
    const others = get().breeds.filter((breed) => !freshIds.has(breed?.id));
    set({ breeds: sortByName([...others, ...fresh]) });
  };

  return {
    breeds: [],
    groups: [],
    hydrated: false,
    isSyncing: false,
    isOffline: false,
    lastSyncedAt: null,
    syncError: null,

    setIsOffline: (offline) => set({ isOffline: offline }),

    // load saved data from db
    hydrateFromDb: async () => {
      if (get().hydrated) return;
      try {
        const cached = await loadCachedData();
        set({
          breeds: sortByName(cached?.breeds),
          groups: sortByName(cached?.groups),
          lastSyncedAt: cached?.lastSyncedAt,
          syncError: cached?.lastError,
        });
      } catch {}
      set({ hydrated: true });
    },

    // get data from api and save in db
    syncFromApi: async () => {
      if (get().isSyncing) return;
      if (get().isOffline) {
        set({ syncError: Strings.OFFLINE_SYNC_SKIPPED });
        return;
      }

      set({ isSyncing: true, syncError: null });
      const errors: string[] = [];
      let lastSyncedAt = get().lastSyncedAt;

      // groups
      try {
        const groups = await getGroups();
        await saveGroups(groups);
        set({ groups: sortByName(groups) });
      } catch {
        errors.push(Strings.SYNC_GROUPS_FAILED);
      }

      // breeds (if some pages fail, the rest are still saved)
      try {
        const { breeds, failedPages } = await getAllBreeds();
        await saveBreeds(breeds);
        upsertBreeds(breeds);
        prefetchListThumbnails(breeds);
        lastSyncedAt = Date.now();
        if (failedPages?.length > 0) errors.push(Strings.syncPagesFailed(failedPages));
      } catch (error: unknown) {
        errors.push(toErrorMessage(error, Strings.SYNC_BREEDS_FAILED));
      }

      const syncError = errors.length > 0 ? Strings.partialSyncError(errors) : null;
      set({ isSyncing: false, syncError, lastSyncedAt });
      saveSyncMeta(lastSyncedAt, syncError).catch(() => {});
    },

    // for details screen
    refreshSingleBreed: async (id) => {
      if (get().isOffline) return;
      try {
        const breed = await getBreedById(id);
        await saveBreeds([breed]);
        upsertBreeds([breed]);
      } catch {}
    },
  };
});
