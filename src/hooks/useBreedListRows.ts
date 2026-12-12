import { useMemo } from 'react';

import { useBreedStore } from '@/store/useBreedStore';
import type { BreedFilters, BreedItem } from '@/types/breed';
import { buildBreedSections, matchesBreedFilters } from '@/utils/breedFilters';

// headers and breeds in one array for FlashList
export type BreedListRow =
  | { type: 'header'; key: string; title: string; count: number }
  | { type: 'breed'; key: string; breed: BreedItem };

interface BreedListRows {
  rows: BreedListRow[];
  stickyHeaderIndices: number[];
  shownCount: number;
  totalCount: number;
}

// search + filters, then group by breed group
export function useBreedListRows(query: string, filters: BreedFilters): BreedListRows {
  const breeds = useBreedStore((s) => s?.breeds);
  const groups = useBreedStore((s) => s?.groups);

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
