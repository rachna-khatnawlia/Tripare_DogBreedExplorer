import type { createNativeStackNavigator } from '@react-navigation/native-stack';

import Strings from '@/constants/strings';
import NavigationStrings, { type RootStackParamList } from '@/navigation/NavigationStrings';
import BreedDetailsScreen from '@/screens/BreedDetailsScreen';
import BreedListScreen from '@/screens/BreedListScreen';

type AppStack = ReturnType<typeof createNativeStackNavigator<RootStackParamList>>;

const MainStack = (Stack: AppStack) => {
  return (
    <>
      <Stack.Screen
        name={NavigationStrings.BREED_LIST}
        component={BreedListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name={NavigationStrings.BREED_DETAILS}
        component={BreedDetailsScreen}
        options={{
          title: Strings.DETAILS_TITLE,
          headerBackTitle: Strings.BACK_TITLE,
        }}
      />
    </>
  );
};

export default MainStack;
