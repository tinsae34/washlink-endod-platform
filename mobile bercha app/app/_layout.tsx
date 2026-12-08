import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { View, ActivityIndicator } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { AdminProvider } from '@/contexts/AdminContext';
import { SellerProvider } from '@/contexts/SellerContext';
import { SalesProvider } from '@/contexts/SalesContext';

export const unstable_settings = {
  anchor: '(admin)',
};

function RootLayoutNav() {
  const { user, loading } = useAuth();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;

    const inLogin = segments[0] === 'login';
    const inAdmin = segments[0] === '(admin)';
    const inSeller = segments[0] === '(seller)';
    const inSales = segments[0] === '(sales)';

    if (!user) {
      if (!inLogin) router.replace('/login');
      return;
    }

    if (user.role === 'admin' && !inAdmin) {
      router.replace('/(admin)');
    } else if (user.role === 'seller' && !inSeller) {
      router.replace('/(seller)');
    } else if (user.role === 'sales' && !inSales) {
      router.replace('/(sales)');
    }
  }, [user, loading, segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#10B981' }}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="(admin)" options={{ headerShown: false }} />
      <Stack.Screen name="(seller)" options={{ headerShown: false }} />
      <Stack.Screen name="(sales)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <AdminProvider>
        <SellerProvider>
          <SalesProvider>
            <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
              <RootLayoutNav />
              <StatusBar style="auto" />
            </ThemeProvider>
          </SalesProvider>
        </SellerProvider>
      </AdminProvider>
    </AuthProvider>
  );
}
