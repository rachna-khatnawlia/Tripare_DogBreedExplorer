import { Paths } from 'expo-file-system';
import { Image } from 'expo-image';

import { IMAGE_CACHE_MAX_MB } from '@/constants/endpoints';
import type { BreedImageItem, BreedItem } from '@/types/breed';

const MAX_CACHE_BYTES = IMAGE_CACHE_MAX_MB * 1024 * 1024;

export type ImageVariant = 'thumb' | 'medium' | 'large';

/**
 * Picks the requested image variant with a graceful fallback.
 * Variant policy:
 *  - list rows      → 'thumb'  (prefetched for every breed, so the list works offline)
 *  - detail hero    → 'medium' (cached on view)
 *  - gallery slides → 'large'  (cached on view only)
 */
export function getBreedImageUrl(
  image: BreedImageItem | undefined,
  variant: ImageVariant
): string | undefined {
  if (!image) return undefined;
  return image[variant] || image?.medium || image?.thumb || image?.url || undefined;
}

/** Thumbnail URL of the first image of each breed — what the list renders. */
function getListThumbnailUrls(breeds: BreedItem[]): string[] {
  const urls: string[] = [];
  for (const breed of breeds) {
    const url = getBreedImageUrl(breed?.attributes?.images?.[0], 'thumb');
    if (url) urls?.push(url);
  }
  return urls;
}

/**
 * Downloads every list thumbnail to the disk cache in the background,
 * so the whole list shows images offline, not just the rows already scrolled past.
 * 283 thumbnails are small; medium/large stay on-demand to respect the size budget.
 */
export function prefetchListThumbnails(breeds: BreedItem[]): void {
  const urls = getListThumbnailUrls(breeds);
  if (urls?.length === 0) return;
  Image.prefetch(urls, { cachePolicy: 'disk' }).catch(() => {
    // Best-effort: rows fall back to on-demand loading.
  });
}

/**
 * Clears the image disk cache if the app cache folder exceeds IMAGE_CACHE_MAX_MB.
 * Returns true when it cleared, so the caller can re-warm list thumbnails.
 */
export async function enforceImageCacheLimit(): Promise<boolean> {
  try {
    if ((Paths.cache.size ?? 0) <= MAX_CACHE_BYTES) return false;
    await Image.clearDiskCache();
    return true;
  } catch {
    // Cache cleanup is best-effort and should never block startup.
    return false;
  }
}
