import type { BreedTraits } from '@/types/breed';

type ScoreTraitKey = Exclude<keyof BreedTraits, 'temperament' | 'exercise_minutes'>;

// traits with a 1-5 score (exercise_minutes is in minutes, so it's handled separately)
export const SCORE_TRAITS: { key: ScoreTraitKey; label: string }[] = [
  { key: 'energy', label: 'Energy Level' },
  { key: 'barking', label: 'Barking Level' },
  { key: 'drooling', label: 'Drooling Level' },
  { key: 'grooming', label: 'Grooming Needs' },
  { key: 'shedding', label: 'Shedding Level' },
  { key: 'trainability', label: 'Trainability' },
  { key: 'good_with_dogs', label: 'Good with Dogs' },
  { key: 'apartment_friendly', label: 'Apartment Friendly' },
  { key: 'good_with_children', label: 'Good with Children' },
  { key: 'good_with_strangers', label: 'Good with Strangers' },
];

export const TRAIT_MAX_SCORE = 5;
export const EXERCISE_MAX_MINUTES = 120;
