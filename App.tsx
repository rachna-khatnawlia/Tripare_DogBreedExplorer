import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import ErrorBoundary from '@/components/Common/ErrorBoundary';
import { Colors } from '@/constants/theme';
import Strings from '@/constants/strings';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useNetworkSync } from '@/hooks/useNetworkSync';
import NavigationStrings from '@/navigation/NavigationStrings';
import type { RootStackParamList } from '@/navigation/types';
import BreedDetailsScreen from '@/screens/BreedDetailsScreen';
import BreedListScreen from '@/screens/BreedListScreen';

SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  // Hydrates from SQLite, then keeps data in sync with the network
  useNetworkSync();

  const isDark = useColorScheme() === 'dark';
  const theme = isDark ? Colors.dark : Colors.light;

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {
      // Ignore if the splash screen is already hidden.
    });
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ErrorBoundary title={Strings.APP_ERROR_TITLE} fallbackMessage={Strings.APP_ERROR_MESSAGE}>
        <NavigationContainer theme={isDark ? DarkTheme : DefaultTheme}>
          <Stack.Navigator
            initialRouteName={NavigationStrings.BREED_LIST}
            screenOptions={{
              headerStyle: { backgroundColor: theme.card },
              headerTintColor: theme.text,
              contentStyle: { backgroundColor: theme.background },
            }}>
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
          </Stack.Navigator>
        </NavigationContainer>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
