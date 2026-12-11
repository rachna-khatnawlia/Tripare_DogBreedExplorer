import { useMemo } from 'react';

import { useBreedStore } from '@/store/useBreedStore';
import type { BreedFilters, BreedItem } from '@/types/breed';
import { buildBreedSections, matchesBreedFilters } from '@/utils/breedFilters';

// FlashList renders one flat array, so section headers and breeds share it.
export type BreedListRow =
  | { type: 'header'; key: string; title: string; count: number }
  | { type: 'breed'; key: string; breed: BreedItem };

interface BreedListRows {
  rows: BreedListRow[];
  stickyHeaderIndices: number[]; // positions of the header rows, so they stick
  shownCount: number;
  totalCount: number;
}

/**
 * Applies search + filters to the cached breeds and groups the result
 * by breed group, ready for a virtualized list.
 */
export function useBreedListRows(query: string, filters: BreedFilters): BreedListRows {
  const breedsById = useBreedStore((s) => s?.breedsById);
  const breedIds = useBreedStore((s) => s?.breedIds);
  const groupsById = useBreedStore((s) => s?.groupsById);
  const groupIds = useBreedStore((s) => s?.groupIds);

  const breeds = useMemo(() => breedIds?.map((id) => breedsById[id]), [breedIds, breedsById]);
  const groups = useMemo(() => groupIds?.map((id) => groupsById[id]), [groupIds, groupsById]);

  const normalizedQuery = query?.trim()?.toLowerCase();

  const filteredBreeds = useMemo(
    () => breeds?.filter((breed) => matchesBreedFilters(breed, normalizedQuery, filters)),
    [breeds, normalizedQuery, filters]
  );

  const { rows, stickyHeaderIndices } = useMemo(() => {
    const flatRows: BreedListRow[] = [];
    const headerIndices: number[] = [];

    for (const section of buildBreedSections(filteredBreeds, groups)) {
      headerIndices?.push(flatRows?.length);
      flatRows?.push({
        type: 'header',
        key: `header-${section?.title}`,
        title: section?.title,
        count: section?.data?.length,
      });
      for (const breed of section?.data) {
        flatRows?.push({ type: 'breed', key: breed?.id, breed });
      }
    }
    return { rows: flatRows, stickyHeaderIndices: headerIndices };
  }, [filteredBreeds, groups]);

  return {
    rows,
    stickyHeaderIndices,
    shownCount: filteredBreeds?.length,
    totalCount: breeds?.length,
  };
}
