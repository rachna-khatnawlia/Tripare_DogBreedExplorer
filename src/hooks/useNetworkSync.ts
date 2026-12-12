//import liraries
import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import { useEffect } from 'react';

import { useBreedStore } from '@/store/useBreedStore';
import { enforceImageCacheLimit, prefetchListThumbnails } from '@/utils/imageCache';

const STALE_AFTER_MS = 60 * 60 * 1000; // 1 hour

const isStateOffline = (state: NetInfoState) =>
  state?.isConnected === false || state?.isInternetReachable === false;

// sync if no data, data older than 1 hour or last sync failed
const shouldSync = () => {
  const { breeds, lastSyncedAt, syncError } = useBreedStore.getState();
  const isStale = !lastSyncedAt || Date.now() - lastSyncedAt > STALE_AFTER_MS;
  return breeds?.length === 0 || isStale || Boolean(syncError);
};

// load from db, then sync with api when online
export const useNetworkSync = () => {
  const hydrateFromDb = useBreedStore((s) => s?.hydrateFromDb);
  const syncFromApi = useBreedStore((s) => s?.syncFromApi);
  const setIsOffline = useBreedStore((s) => s?.setIsOffline);

  useEffect(() => {
    let unsubscribe = () => {};

    const start = async () => {
      // 1. show saved data
      await hydrateFromDb();

      // 2. if image cache was too big and got cleared, download list thumbnails again
      if (await enforceImageCacheLimit()) {
        prefetchListThumbnails(useBreedStore.getState().breeds);
      }

      // 3. runs once now and again on every network change
      unsubscribe = NetInfo.addEventListener((state) => {
        const offline = isStateOffline(state);
        setIsOffline(offline);
        if (!offline && shouldSync()) syncFromApi();
      });
    };

    start();
    return () => unsubscribe();
  }, [hydrateFromDb, setIsOffline, syncFromApi]);
};
