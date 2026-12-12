import type { NativeStackScreenProps } from '@react-navigation/native-stack';

const NavigationStrings = {
  BREED_LIST: 'BreedList',
  BREED_DETAILS: 'BreedDetails',
} as const;

// route params
export type RootStackParamList = {
  [NavigationStrings.BREED_LIST]: undefined;
  [NavigationStrings.BREED_DETAILS]: { id: string };
};

// props for a screen, eg ScreenProps<'BreedDetails'>
export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;

export default NavigationStrings;
