import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { authApi } from '../api/finance';
import type { AuthTokens, AuthUser } from '../api/types';

interface AuthContextValue {
  user: AuthUser | null;
  tokens: AuthTokens | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (payload: Partial<AuthUser>) => Promise<void>;
  updatePreferences: (payload: Partial<AuthUser['profile']>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tokens, setTokens] = useState<AuthTokens | null>(() => {
    const stored = localStorage.getItem('smartfinance_tokens');
    return stored ? (JSON.parse(stored) as AuthTokens) : null;
  });
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    if (!tokens) {
      setLoading(false);
      return;
    }
    try {
      const profile = await authApi.me();
      setUser(profile);
    } catch (error) {
      console.error('Failed to load profile', error);
      localStorage.removeItem('smartfinance_tokens');
      setTokens(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [tokens]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const login = useCallback(async (username: string, password: string) => {
    setLoading(true);
    try {
      const authTokens = await authApi.login({ username, password });
      setTokens(authTokens);
      const profile = await authApi.me();
      setUser(profile);
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (username: string, email: string, password: string) => {
    setLoading(true);
    try {
      const authTokens = await authApi.register({ username, email, password });
      setTokens(authTokens);
      const profile = await authApi.me();
      setUser(profile);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    if (tokens?.refresh) {
      await authApi.logout(tokens.refresh);
    }
    setTokens(null);
    setUser(null);
  }, [tokens]);

  const refreshProfile = useCallback(async () => {
    await loadProfile();
  }, [loadProfile]);

  const updateProfile = useCallback(
    async (payload: Partial<AuthUser>) => {
      const updated = await authApi.updateProfile(payload);
      setUser(updated);
    },
    [],
  );

  const updatePreferences = useCallback(
    async (payload: Partial<AuthUser['profile']>) => {
      const updatedProfile = await authApi.updateSettings(payload);
      setUser((prev) => (prev ? { ...prev, profile: updatedProfile } : prev));
    },
    [],
  );

  const value = useMemo(
    () => ({
      user,
      tokens,
      loading,
      login,
      register,
      logout,
      refreshProfile,
      updateProfile,
      updatePreferences,
    }),
    [user, tokens, loading, login, register, logout, refreshProfile, updateProfile, updatePreferences],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
