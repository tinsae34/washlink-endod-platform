import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen'
import { useFrameworkReady } from '../hooks/useFrameworkReady';
import { LanguageProvider } from '../context/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useFrameworkReady();
  const [fontsLoaded] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  // Clear any old service provider tokens on app start
  useEffect(() => {
    const clearOldTokens = async () => {
      try {
        // Check if there's an old token that might be from service provider
        const existingToken = await AsyncStorage.getItem('userToken');
        if (existingToken) {
          console.log('🧹 Clearing old cached token from previous app version...');
          // Clear all auth-related data to ensure fresh start
          await AsyncStorage.multiRemove(['user', 'userToken', 'token', 'provider', 'providerToken']);
          console.log('✅ Old tokens cleared successfully');
        }
      } catch (error) {
        console.error('Error clearing old tokens:', error);
      }
    };
    
    // Only run once on app initialization
    clearOldTokens();
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <LanguageProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="login" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="light" />
    </LanguageProvider>
  );
}