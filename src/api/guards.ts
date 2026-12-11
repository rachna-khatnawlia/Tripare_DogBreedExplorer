import { ApiError } from '@/api/apiClient';
import type {
  BreedAttributes,
  BreedImageItem,
  BreedItem,
  BreedsResponse,
  BreedTraits,
  GroupItem,
  GroupsResponse,
  NumberRange,
  SingleBreedResponse,
} from '@/types/breed';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value?.trim()?.length > 0
    ? value
    : undefined;
}

function readNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : undefined;
}

function readBoolean(value: unknown): boolean | undefined {
  return typeof value === 'boolean' ? value : undefined;
}

function readStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value?.filter((item): item is string => typeof item === 'string');
}

function parseNumberRange(value: unknown): NumberRange | undefined {
  if (!isRecord(value)) return undefined;
  const min = readNumber(value?.min);
  const max = readNumber(value?.max);
  if (min === undefined || max === undefined) return undefined;
  return { min, max };
}

function parseBreedImage(value: unknown): BreedImageItem | null {
  if (!isRecord(value)) return null;
  const id = readString(value?.id);
  const url = readString(value?.url) ?? '';
  const thumb = readString(value?.thumb) ?? url;
  const medium = readString(value?.medium) ?? thumb;
  const large = readString(value?.large) ?? medium;

  if (!id || (!url && !thumb && !medium && !large)) {
    return null;
  }

  let attribution: BreedImageItem['attribution'];
  if (isRecord(value?.attribution)) {
    attribution = {
      author: readString(value?.attribution?.author),
      license: readString(value?.attribution?.license),
      source: readString(value?.attribution?.source),
    };
  }

  return { id, url, thumb, medium, large, attribution };
}

function parseTraits(value: unknown): BreedTraits | undefined {
  if (!isRecord(value)) return undefined;
  return {
    energy: readNumber(value?.energy),
    barking: readNumber(value?.barking),
    drooling: readNumber(value?.drooling),
    grooming: readNumber(value?.grooming),
    shedding: readNumber(value?.shedding),
    trainability: readNumber(value?.trainability),
    good_with_dogs: readNumber(value?.good_with_dogs),
    exercise_minutes: readNumber(value?.exercise_minutes),
    apartment_friendly: readNumber(value?.apartment_friendly),
    good_with_children: readNumber(value?.good_with_children),
    good_with_strangers: readNumber(value?.good_with_strangers),
    temperament: readStringArray(value?.temperament),
  };
}

export function parseBreedItem(value: unknown): BreedItem | null {
  if (!isRecord(value)) return null;
  const id = readString(value?.id);
  const type = readString(value?.type) ?? 'breed';
  if (!id || !isRecord(value?.attributes)) return null;

  const rawAttrs = value?.attributes;
  const name = readString(rawAttrs?.name);
  if (!name) return null;

  const rawImages = Array.isArray(rawAttrs?.images) ? rawAttrs?.images : [];
  const images = rawImages
    ?.map(parseBreedImage)
    ?.filter((img): img is BreedImageItem => img !== null);

  const attributes: BreedAttributes = {
    name,
    description: readString(rawAttrs?.description),
    hypoallergenic: readBoolean(rawAttrs?.hypoallergenic),
    life: parseNumberRange(rawAttrs?.life),
    male_weight: parseNumberRange(rawAttrs?.male_weight),
    female_weight: parseNumberRange(rawAttrs?.female_weight),
    male_height: parseNumberRange(rawAttrs?.male_height),
    female_height: parseNumberRange(rawAttrs?.female_height),
    origin: isRecord(rawAttrs?.origin)
      ? {
          era: readString(rawAttrs?.origin?.era),
          region: readString(rawAttrs?.origin?.region),
          country: readString(rawAttrs?.origin?.country),
        }
      : undefined,
    coat: isRecord(rawAttrs?.coat)
      ? {
          type: readString(rawAttrs?.coat?.type),
          length: readString(rawAttrs?.coat?.length),
          colors: readStringArray(rawAttrs?.coat?.colors),
        }
      : undefined,
    other_names: readStringArray(rawAttrs?.other_names),
    recognized_by: readStringArray(rawAttrs?.recognized_by),
    traits: parseTraits(rawAttrs?.traits),
    images,
  };

  let relationships: BreedItem['relationships'];
  if (
    isRecord(value?.relationships) &&
    isRecord(value?.relationships?.group) &&
    isRecord(value?.relationships?.group?.data)
  ) {
    const groupId = readString(value?.relationships?.group?.data?.id);
    if (groupId) {
      relationships = {
        group: {
          data: {
            id: groupId,
            type: readString(value?.relationships?.group?.data?.type) ?? 'group',
          },
        },
      };
    }
  }

  return { id, type, attributes, relationships };
}

function parseGroupItem(value: unknown): GroupItem | null {
  if (!isRecord(value)) return null;
  const id = readString(value?.id);
  const type = readString(value?.type) ?? 'group';
  if (!id || !isRecord(value?.attributes)) return null;

  const name = readString(value?.attributes?.name);
  if (!name) return null;

  return { id, type, attributes: { name } };
}

export function parseBreedsResponse(raw: unknown): BreedsResponse {
  if (!isRecord(raw) || !Array.isArray(raw?.data)) {
    throw new ApiError('Invalid breeds response format');
  }

  const data = raw?.data
    ?.map(parseBreedItem)
    ?.filter((item): item is BreedItem => item !== null);

  let meta: BreedsResponse['meta'];
  if (isRecord(raw?.meta) && isRecord(raw?.meta?.pagination)) {
    const pag = raw?.meta?.pagination;
    const current = readNumber(pag?.current) ?? 1;
    const next = readNumber(pag?.next) ?? null;
    const last = readNumber(pag?.last) ?? 1;
    const records = readNumber(pag?.records) ?? data?.length;
    meta = { pagination: { current, next, last, records } };
  }

  return { data, meta };
}

export function parseSingleBreedResponse(raw: unknown): SingleBreedResponse {
  if (!isRecord(raw)) {
    throw new ApiError('Invalid breed response format');
  }

  const breed = parseBreedItem(raw?.data);
  if (!breed) {
    throw new ApiError('Malformed breed record received');
  }

  return { data: breed };
}

export function parseGroupsResponse(raw: unknown): GroupsResponse {
  if (!isRecord(raw) || !Array.isArray(raw?.data)) {
    throw new ApiError('Invalid groups response format');
  }

  const data = raw?.data
    ?.map(parseGroupItem)
    ?.filter((item): item is GroupItem => item !== null);

  return { data };
}
