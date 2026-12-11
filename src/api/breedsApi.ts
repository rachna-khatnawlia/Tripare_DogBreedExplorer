import { apiGet } from '@/api/apiClient';
import {
  parseBreedsResponse,
  parseGroupsResponse,
  parseSingleBreedResponse,
} from '@/api/guards';
import { ENDPOINTS } from '@/constants/endpoints';
import type { BreedItem, BreedsResponse, GroupItem } from '@/types/breed';

const PAGE_SIZE = 48;
const BATCH_SIZE = 2;

export interface FetchAllBreedsResult {
  breeds: BreedItem[];
  failedPages: number[];
  totalPages: number;
}

export async function getBreedsPage(
  pageNumber = 1,
  pageSize = PAGE_SIZE
): Promise<BreedsResponse> {
  const raw = await apiGet<unknown>(ENDPOINTS.BREEDS, {
    params: {
      'page[number]': pageNumber,
      'page[size]': pageSize,
    },
  });
  return parseBreedsResponse(raw);
}

export async function getAllBreeds(
  onProgress?: (loadedPages: number, totalPages: number) => void
): Promise<FetchAllBreedsResult> {
  const firstPage = await getBreedsPage(1, PAGE_SIZE);
  const totalPages = firstPage?.meta?.pagination?.last ?? 1;

  const breedMap = new Map<string, BreedItem>();
  for (const breed of firstPage?.data) {
    breedMap?.set(breed?.id, breed);
  }

  let loadedPages = 1;
  const failedPages: number[] = [];
  onProgress?.(loadedPages, totalPages);

  for (let start = 2; start <= totalPages; start += BATCH_SIZE) {
    const batchPages: number[] = [];
    for (
      let page = start;
      page < start + BATCH_SIZE && page <= totalPages;
      page += 1
    ) {
      batchPages?.push(page);
    }

    const results = await Promise.allSettled(
      batchPages?.map((page) => getBreedsPage(page, PAGE_SIZE))
    );

    results?.forEach((result, index) => {
      const pageNum = batchPages[index];
      if (result?.status === 'fulfilled') {
        for (const breed of result?.value?.data) {
          breedMap?.set(breed?.id, breed);
        }
      } else {
        failedPages?.push(pageNum);
      }
      loadedPages += 1;
    });

    onProgress?.(loadedPages, totalPages);
  }

  return {
    breeds: Array.from(breedMap?.values()),
    failedPages,
    totalPages,
  };
}

export async function getBreedById(id: string): Promise<BreedItem> {
  const raw = await apiGet<unknown>(ENDPOINTS.BREED_BY_ID(id));
  return parseSingleBreedResponse(raw).data;
}

export async function getGroups(): Promise<GroupItem[]> {
  const raw = await apiGet<unknown>(ENDPOINTS.GROUPS);
  return parseGroupsResponse(raw).data;
}
