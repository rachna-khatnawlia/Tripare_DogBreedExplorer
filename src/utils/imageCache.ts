import { Paths } from 'expo-file-system';
import { Image } from 'expo-image';

import { IMAGE_CACHE_MAX_MB } from '@/constants/endpoints';
import type { BreedImageItem, BreedItem } from '@/types/breed';

const MAX_CACHE_BYTES = IMAGE_CACHE_MAX_MB * 1024 * 1024;

export type ImageVariant = 'thumb' | 'medium' | 'large';

// list uses thumb, detail header uses medium, gallery uses large
// falls back to whatever size the API has
export function getBreedImageUrl(
  image: BreedImageItem | undefined,
  variant: ImageVariant
): string | undefined {
  if (!image) return undefined;
  return image[variant] || image?.medium || image?.thumb || image?.url || undefined;
}

function getListThumbnailUrls(breeds: BreedItem[]): string[] {
  const urls: string[] = [];
  for (const breed of breeds) {
    const url = getBreedImageUrl(breed?.attributes?.images?.[0], 'thumb');
    if (url) urls?.push(url);
  }
  return urls;
}

// save all list thumbnails to disk so the list has images offline
// (bigger sizes are only cached when opened)
export function prefetchListThumbnails(breeds: BreedItem[]): void {
  const urls = getListThumbnailUrls(breeds);
  if (urls?.length === 0) return;
  Image.prefetch(urls, { cachePolicy: 'disk' }).catch(() => {});
}

// clear image cache when it goes over IMAGE_CACHE_MAX_MB, returns true if cleared
export async function enforceImageCacheLimit(): Promise<boolean> {
  try {
    if ((Paths.cache.size ?? 0) <= MAX_CACHE_BYTES) return false;
    await Image.clearDiskCache();
    return true;
  } catch {
    return false;
  }
}
