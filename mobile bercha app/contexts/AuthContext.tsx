import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthUser, UserRole } from '@/lib/types';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  role: UserRole | null;
  isAdmin: boolean;
  isSeller: boolean;
  isSales: boolean;
  setUser: (user: AuthUser | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'bercha_auth_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUserState(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load auth user', e);
    } finally {
      setLoading(false);
    }
  };

  const setUser = async (u: AuthUser | null) => {
    setUserState(u);
    if (u) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    } else {
      await AsyncStorage.removeItem(STORAGE_KEY);
    }
  };

  const logout = async () => {
    setUserState(null);
    await AsyncStorage.multiRemove([STORAGE_KEY, 'admin', 'seller']);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        role: user?.role ?? null,
        isAdmin: user?.role === 'admin',
        isSeller: user?.role === 'seller',
        isSales: user?.role === 'sales',
        setUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
