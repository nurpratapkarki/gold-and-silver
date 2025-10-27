import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiGet, apiSend } from '../constants/api';

export type User = {
  id: number;
  username: string;
  email: string;
  full_name?: string | null;
  phone?: string | null;
  province?: string;
  district?: string;
  municipality?: string;
  ward_no?: string;
  landmark?: string;
};

export type AuthContextType = {
  ready: boolean;
  user: User | null;
  accessToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; full_name?: string; phone?: string; username?: string; province?: string; district?: string; municipality?: string; ward_no?: string; landmark?: string }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function persistTokens(access: string, refresh: string) {
  await AsyncStorage.multiSet([
    ['auth/access', access],
    ['auth/refresh', refresh],
  ]);
}

async function clearTokens() {
  await AsyncStorage.multiRemove(['auth/access', 'auth/refresh']);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const result = await AsyncStorage.multiGet(['auth/access', 'auth/refresh']);
        const access = result[0]?.[1] || null;
        const refresh = result[1]?.[1] || null;
        
        if (access) {
          setAccessToken(access);
          try {
            const me = await apiGet('/auth/me', {}, access);
            setUser(me);
            await AsyncStorage.setItem('user/profile', JSON.stringify(me));
          } catch (error) {
            // Token invalid, try refresh
            if (refresh) {
              try {
                const resp = await apiSend('POST', '/auth/refresh', { refresh });
                const newAccess = resp?.access as string;
                if (newAccess) {
                  setAccessToken(newAccess);
                  await persistTokens(newAccess, refresh);
                  const me = await apiGet('/auth/me', {}, newAccess);
                  setUser(me);
                  await AsyncStorage.setItem('user/profile', JSON.stringify(me));
                }
              } catch (refreshError) {
                // Refresh failed, clear everything
                await clearTokens();
                setUser(null);
                setAccessToken(null);
              }
            } else {
              // No refresh token, clear access token
              await clearTokens();
              setUser(null);
              setAccessToken(null);
            }
          }
        }
      } catch (error) {
        console.log('Auth initialization error:', error);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const value = useMemo(() => ({
    ready,
    user,
    accessToken,
    login: async (email: string, password: string) => {
      const resp = await apiSend('POST', '/auth/login', { email, password });
      const { access, refresh } = resp;
      if (!access || !refresh) {
        throw new Error('Invalid login response');
      }
      setAccessToken(access);
      await persistTokens(access, refresh);
      const me = await apiGet('/auth/me', {}, access);
      setUser(me);
      await AsyncStorage.setItem('user/profile', JSON.stringify(me));
    },
    register: async (data: { email: string; password: string; full_name?: string; phone?: string; username?: string; province?: string; district?: string; municipality?: string; ward_no?: string; landmark?: string }) => {
      await apiSend('POST', '/auth/register', data);
      const resp = await apiSend('POST', '/auth/login', { email: data.email, password: data.password });
      const { access, refresh } = resp;
      if (!access || !refresh) {
        throw new Error('Invalid login response');
      }
      setAccessToken(access);
      await persistTokens(access, refresh);
      const me = await apiGet('/auth/me', {}, access);
      setUser(me);
      await AsyncStorage.setItem('user/profile', JSON.stringify(me));
    },
    logout: async () => {
      setUser(null);
      setAccessToken(null);
      await clearTokens();
      await AsyncStorage.removeItem('user/profile');
    },
  }), [ready, user, accessToken]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}