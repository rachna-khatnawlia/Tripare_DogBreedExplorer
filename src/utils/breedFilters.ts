import Strings from '@/constants/strings';
import type {
  BreedFilters,
  BreedItem,
  BreedTraits,
  CoatLength,
  GroupItem,
  SizeBand,
} from '@/types/breed';

export const DEFAULT_FILTERS: BreedFilters = {
  groupIds: [],
  sizeBands: [],
  coatLengths: [],
  hypoallergenic: 'all',
  minGoodWithChildren: 0,
  minGoodWithDogs: 0,
  minGoodWithStrangers: 0,
};

export const SIZE_BANDS: SizeBand[] = ['small', 'medium', 'large', 'giant'];
export const COAT_LENGTHS: CoatLength[] = ['short', 'medium', 'long', 'wire'];

export const SIZE_BAND_LABELS: Record<SizeBand, string> = {
  small: 'Small (<10 kg)',
  medium: 'Medium (10–24 kg)',
  large: 'Large (25–44 kg)',
  giant: 'Giant (45+ kg)',
};

export const COAT_LENGTH_LABELS: Record<CoatLength, string> = {
  short: 'Short',
  medium: 'Medium',
  long: 'Long',
  wire: 'Wire',
};

// Each trait-threshold filter maps to one numeric trait on the breed.
type ThresholdKey = 'minGoodWithChildren' | 'minGoodWithDogs' | 'minGoodWithStrangers';

export const TRAIT_THRESHOLD_FILTERS: {
  filterKey: ThresholdKey;
  traitKey: keyof BreedTraits;
  label: string;
}[] = [
  { filterKey: 'minGoodWithChildren', traitKey: 'good_with_children', label: 'Good with Children' },
  { filterKey: 'minGoodWithDogs', traitKey: 'good_with_dogs', label: 'Good with Dogs' },
  { filterKey: 'minGoodWithStrangers', traitKey: 'good_with_strangers', label: 'Good with Strangers' },
];

/** Average of the male and female weight midpoints, in kg. */
export function getAverageWeightKg(breed: BreedItem): number | null {
  const { male_weight: male, female_weight: female } = breed?.attributes;
  const midpoints: number[] = [];

  if (male) midpoints?.push((male?.min + male?.max) / 2);
  if (female) midpoints?.push((female?.min + female?.max) / 2);
  if (midpoints?.length === 0) return null;

  return midpoints?.reduce((sum, value) => sum + value, 0) / midpoints?.length;
}

export function getSizeBand(breed: BreedItem): SizeBand | null {
  const avgKg = getAverageWeightKg(breed);
  if (avgKg === null) return null;
  if (avgKg < 10) return 'small';
  if (avgKg < 25) return 'medium';
  if (avgKg < 45) return 'large';
  return 'giant';
}

export function getBreedGroupId(breed: BreedItem): string | null {
  return breed?.relationships?.group?.data?.id ?? null;
}

export function countActiveFilters(filters: BreedFilters): number {
  let count = filters?.groupIds?.length + filters?.sizeBands?.length + filters?.coatLengths?.length;
  if (filters?.hypoallergenic !== 'all') count += 1;
  for (const { filterKey } of TRAIT_THRESHOLD_FILTERS) {
    if (filters[filterKey] > 0) count += 1;
  }
  return count;
}

function matchesSearch(breed: BreedItem, query: string): boolean {
  if (query?.length === 0) return true;
  const { name, other_names } = breed?.attributes;
  if (name?.toLowerCase()?.includes(query)) return true;
  return other_names?.some((n) => n?.toLowerCase()?.includes(query)) ?? false;
}

function matchesHypoallergenic(breed: BreedItem, filters: BreedFilters): boolean {
  const value = breed?.attributes?.hypoallergenic;
  if (filters?.hypoallergenic === 'yes') return value === true;
  if (filters?.hypoallergenic === 'no') return value === false;
  return true;
}

function matchesTraitThresholds(breed: BreedItem, filters: BreedFilters): boolean {
  const traits = breed?.attributes?.traits;
  return TRAIT_THRESHOLD_FILTERS.every(({ filterKey, traitKey }) => {
    const minimum = filters[filterKey];
    if (minimum <= 0) return true;
    const score = traits?.[traitKey];
    return typeof score === 'number' && score >= minimum;
  });
}

/** `query` must already be trimmed and lower-cased. */
export function matchesBreedFilters(
  breed: BreedItem,
  query: string,
  filters: BreedFilters
): boolean {
  if (!matchesSearch(breed, query)) return false;

  if (filters?.groupIds?.length > 0) {
    const groupId = getBreedGroupId(breed);
    if (!groupId || !filters?.groupIds?.includes(groupId)) return false;
  }

  if (filters?.sizeBands?.length > 0) {
    const band = getSizeBand(breed);
    if (!band || !filters?.sizeBands?.includes(band)) return false;
  }

  if (filters?.coatLengths?.length > 0) {
    const coatLength = breed?.attributes?.coat?.length?.toLowerCase() ?? '';
    if (!filters?.coatLengths?.some((c) => coatLength?.includes(c))) return false;
  }

  return matchesHypoallergenic(breed, filters) && matchesTraitThresholds(breed, filters);
}

export interface BreedSection {
  title: string;
  data: BreedItem[];
}

/**
 * Groups breeds under their breed-group name, in group order.
 * Breeds with no group (or a group we haven't loaded) go into a trailing
 * "Other" section, so nothing disappears when /groups fails to load.
 */
export function buildBreedSections(
  breeds: BreedItem[],
  groups: GroupItem[]
): BreedSection[] {
  const breedsByGroup = new Map<string, BreedItem[]>();
  const ungrouped: BreedItem[] = [];
  const knownGroupIds = new Set(groups?.map((g) => g?.id));

  for (const breed of breeds) {
    const groupId = getBreedGroupId(breed);
    if (groupId && knownGroupIds?.has(groupId)) {
      const bucket = breedsByGroup?.get(groupId) ?? [];
      bucket?.push(breed);
      breedsByGroup?.set(groupId, bucket);
    } else {
      ungrouped?.push(breed);
    }
  }

  const sections: BreedSection[] = groups
    ?.map((group) => ({ title: group?.attributes?.name, data: breedsByGroup?.get(group?.id) ?? [] }))
    ?.filter((section) => section?.data?.length > 0);

  if (ungrouped?.length > 0) {
    sections?.push({ title: Strings.OTHER_GROUP, data: ungrouped });
  }
  return sections;
}
