import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import { useEffect, useRef } from 'react';

import { useBreedStore } from '@/store/useBreedStore';
import { enforceImageCacheLimit, prefetchListThumbnails } from '@/utils/imageCache';

const STALE_AFTER_MS = 60 * 60 * 1000; // 1 hour

function isStateOffline(state: NetInfoState): boolean {
  return state?.isConnected === false || state?.isInternetReachable === false;
}

// Sync when there is nothing cached, the cache is older than an hour, or the last sync failed.
function shouldSync(): boolean {
  const { breedIds, lastSyncedAt, syncError } = useBreedStore.getState();
  const isStale = lastSyncedAt === null || Date.now() - lastSyncedAt > STALE_AFTER_MS;
  return breedIds?.length === 0 || isStale || syncError !== null;
}

/**
 * App-level offline-first bootstrap:
 *  1. hydrate the store from SQLite (instant, works offline)
 *  2. trim the image cache if it is over budget
 *  3. sync from the API if online and needed
 *  4. re-sync in the background whenever connectivity returns
 */
export function useNetworkSync() {
  const hydrateFromDb = useBreedStore((s) => s?.hydrateFromDb);
  const syncFromApi = useBreedStore((s) => s?.syncFromApi);
  const setIsOffline = useBreedStore((s) => s?.setIsOffline);
  const wasOfflineRef = useRef<boolean | null>(null);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      await hydrateFromDb();
      if (!active) return;

      const cacheWasCleared = await enforceImageCacheLimit();

      const netState = await NetInfo.fetch();
      if (!active) return;

      const offline = isStateOffline(netState);
      wasOfflineRef.current = offline;
      setIsOffline(offline);
      if (offline) return;

      if (shouldSync()) {
        await syncFromApi(); // also prefetches thumbnails
      } else if (cacheWasCleared) {
        const { breedsById } = useBreedStore.getState();
        prefetchListThumbnails(Object.values(breedsById));
      }
    }

    bootstrap();

    const unsubscribe = NetInfo.addEventListener((netState) => {
      const offline = isStateOffline(netState);
      const cameBackOnline = wasOfflineRef?.current === true && !offline;
      wasOfflineRef.current = offline;
      setIsOffline(offline);

      if (cameBackOnline && shouldSync()) {
        syncFromApi();
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [hydrateFromDb, setIsOffline, syncFromApi]);
}
