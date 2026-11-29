import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { User } from '../services/api';
import { apiService } from '../services/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (phone: string, otp: string, fullName?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  requestOTP: (phone: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in on app start
    const initAuth = async () => {
      try {
        const storedUser = apiService.getStoredUser();
        if (storedUser && apiService.isAuthenticated()) {
          setUser(storedUser);
          // Try to verify token is still valid
          try {
            const response = await apiService.getCurrentUser();
            if (response.data) {
              setUser(response.data);
              // Update stored user data
              localStorage.setItem('user', JSON.stringify(response.data));
              localStorage.setItem('washlink-user', JSON.stringify(response.data));
            }
          } catch (error) {
            console.warn('Could not verify token, using stored user:', error);
            // Keep the stored user data for offline functionality
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        // Only logout if we can't even read stored data
        if (!apiService.getStoredUser()) {
          await logout();
        }
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const requestOTP = async (phone: string) => {
    try {
      const response = await apiService.requestOTP({ phone_number: phone });
      
      if (response.data) {
        return { success: true };
      } else {
        return { success: false, error: response.error || 'Failed to send OTP' };
      }
    } catch (error) {
      console.error('OTP request error:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const login = async (phone: string, otp: string, fullName?: string) => {
    try {
      const response = await apiService.verifyOTP({
        phone_number: phone,
        otp_code: otp,
        full_name: fullName
      });

      if (response.data) {
        setUser(response.data.user);
        return { success: true };
      } else {
        return { success: false, error: response.error || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const logout = async () => {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
    }
  };

  const refreshUser = async () => {
    try {
      const response = await apiService.getCurrentUser();
      if (response.data) {
        setUser(response.data);
        // Update stored user data
        localStorage.setItem('user', JSON.stringify(response.data));
        localStorage.setItem('washlink-user', JSON.stringify(response.data));
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    refreshUser,
    requestOTP
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
