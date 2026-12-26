import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { Suspense } from 'react';
import { ActivityIndicator, View, useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { RetourAccueil } from '@/components/session';
import FirestoreGate from '@/components/firestore-gate';
import { NOM_BASE, runMigrations } from '@/db/migrations';
import { StatusBar } from 'expo-status-bar';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <>
      <AnimatedSplashOverlay />
      <FirestoreGate>
        <Suspense fallback={<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator /></View>}>
          <SQLiteProvider databaseName={NOM_BASE} onInit={runMigrations} useSuspense>
            <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
              <StatusBar style="dark" />
              <AppTabs />
              <RetourAccueil />
            </ThemeProvider>
          </SQLiteProvider>
        </Suspense>
      </FirestoreGate>
    </>
  );
}
