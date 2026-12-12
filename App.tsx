import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import ErrorBoundary from '@/components/Common/ErrorBoundary';
import Strings from '@/constants/strings';
import { useNetworkSync } from '@/hooks/useNetworkSync';
import Routes from '@/navigation/Routes';

SplashScreen.preventAutoHideAsync();

export default function App() {
  useNetworkSync();

  const isDark = useColorScheme() === 'dark';

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ErrorBoundary title={Strings.APP_ERROR_TITLE} fallbackMessage={Strings.APP_ERROR_MESSAGE}>
        <Routes />
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
