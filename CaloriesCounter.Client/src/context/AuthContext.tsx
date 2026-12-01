import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import api from '../api/axios';
import type { LoginResponse, UserProfile } from '../types/api';
import { useQueryClient } from '@tanstack/react-query';

interface AuthContextType {
  token: string | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  needsOnboarding: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (email: string, password: string) => Promise<UserProfile>;
  logout: () => void;
  refreshProfile: () => Promise<UserProfile>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(localStorage.getItem('token')));

  const queryClient = useQueryClient();

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setProfile(null);
    queryClient.clear();
  };

  const refreshProfile = async (): Promise<UserProfile> => {
    const { data } = await api.get<UserProfile>('/api/profile');
    setProfile(data);
    return data;
  };

  useEffect(() => {
    const initAuth = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        await refreshProfile();
      } catch {
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<UserProfile> => {
    const { data } = await api.post<LoginResponse>('/api/auth/login', { email, password });
    queryClient.clear();
    localStorage.setItem('token', data.token);
    setToken(data.token);
    return await refreshProfile();
  };

  const register = async (email: string, password: string): Promise<UserProfile> => {
    await api.post('/api/auth/register', { email, password });
    return await login(email, password);
  };

  const isAuthenticated = Boolean(token && profile);
  const needsOnboarding = Boolean(profile && profile.dailyCaloriesGoal === 0);

  return (
    <AuthContext.Provider
      value={{
        token,
        profile,
        isLoading,
        isAuthenticated,
        needsOnboarding,
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}