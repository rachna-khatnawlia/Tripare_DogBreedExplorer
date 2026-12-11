import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import NavigationStrings from '@/navigation/NavigationStrings';

export type RootStackParamList = {
  [NavigationStrings.BREED_LIST]: undefined;
  [NavigationStrings.BREED_DETAILS]: { id: string };
};

export type BreedListScreenProps = NativeStackScreenProps<
  RootStackParamList,
  typeof NavigationStrings.BREED_LIST
>;

export type BreedDetailsScreenProps = NativeStackScreenProps<
  RootStackParamList,
  typeof NavigationStrings.BREED_DETAILS
>;
