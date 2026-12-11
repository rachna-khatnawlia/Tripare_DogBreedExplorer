export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://dogapi.dog/api/v2';

export const IMAGE_CACHE_MAX_MB = Number(
  process.env.EXPO_PUBLIC_IMAGE_CACHE_MAX_MB ?? '80'
);

export const ENDPOINTS = {
  BREEDS: '/breeds',
  BREED_BY_ID: (id: string) => `/breeds/${id}`,
  GROUPS: '/groups',
} as const;
