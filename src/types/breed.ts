export interface NumberRange {
  min: number;
  max: number;
}

export interface BreedImageItem {
  id: string;
  url: string;
  thumb: string;
  medium: string;
  large: string;
  attribution?: {
    author?: string;
    license?: string;
    source?: string;
  };
}

export interface BreedTraits {
  energy?: number;
  barking?: number;
  drooling?: number;
  grooming?: number;
  shedding?: number;
  trainability?: number;
  good_with_dogs?: number;
  exercise_minutes?: number;
  apartment_friendly?: number;
  good_with_children?: number;
  good_with_strangers?: number;
  temperament?: string[];
}

export interface BreedAttributes {
  name: string;
  description?: string;
  hypoallergenic?: boolean;
  life?: NumberRange;
  male_weight?: NumberRange;
  female_weight?: NumberRange;
  male_height?: NumberRange;
  female_height?: NumberRange;
  origin?: {
    era?: string;
    region?: string;
    country?: string;
  };
  coat?: {
    type?: string;
    length?: string;
    colors?: string[];
  };
  other_names?: string[];
  recognized_by?: string[];
  traits?: BreedTraits;
  images?: BreedImageItem[];
}

export interface BreedItem {
  id: string;
  type: string;
  attributes: BreedAttributes;
  relationships?: {
    group?: {
      data?: {
        id: string;
        type: string;
      };
    };
  };
}

export interface GroupItem {
  id: string;
  type: string;
  attributes: {
    name: string;
  };
}

export interface BreedsResponse {
  data: BreedItem[];
  meta?: {
    pagination?: {
      current: number;
      next: number | null;
      last: number;
      records: number;
    };
  };
}

export interface SingleBreedResponse {
  data: BreedItem;
}

export interface GroupsResponse {
  data: GroupItem[];
}

export type SizeBand = 'small' | 'medium' | 'large' | 'giant';

export type CoatLength = 'short' | 'medium' | 'long' | 'wire';

export type HypoallergenicOption = 'all' | 'yes' | 'no';

export interface BreedFilters {
  groupIds: string[];
  sizeBands: SizeBand[];
  coatLengths: CoatLength[];
  hypoallergenic: HypoallergenicOption;
  minGoodWithChildren: number;
  minGoodWithDogs: number;
  minGoodWithStrangers: number;
}
