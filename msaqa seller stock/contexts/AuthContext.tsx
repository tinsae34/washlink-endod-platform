import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { shopAPI, Shop } from '@/lib/api';

interface AuthContextType {
  shop: Shop | null;
  token: string | null;
  loading: boolean;
  session: boolean;
  signIn: (username: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = '@shop_auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [shop, setShop] = useState<Shop | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load saved session on mount
  useEffect(() => {
    loadSession();
  }, []);

  const loadSession = async () => {
    try {
      const savedData = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedData) {
        const { shop: savedShop, token: savedToken } = JSON.parse(savedData);
        setShop(savedShop);
        setToken(savedToken);
        shopAPI.setToken(savedToken);
      }
    } catch (error) {
      console.error('Failed to load session:', error);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (username: string, password: string) => {
    try {
      setLoading(true);
      const response = await shopAPI.login(username, password);
      
      setShop(response.shop);
      setToken(response.token);
      
      // Save to AsyncStorage
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ shop: response.shop, token: response.token })
      );
      
      setLoading(false);
      return { error: null };
    } catch (error: any) {
      setLoading(false);
      return { error: { message: error.message || 'Login failed' } };
    }
  };

  const signOut = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      shopAPI.clearToken();
      setShop(null);
      setToken(null);
    } catch (error) {
      console.error('Failed to sign out:', error);
    }
  };

  const session = !!shop && !!token;

  return (
    <AuthContext.Provider value={{ shop, token, loading, session, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
