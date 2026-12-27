import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as authApi from '../api/auth';
import { refreshSession } from '../api/client';
import {
  setAccessToken,
  setRefreshToken,
  getRefreshToken,
  clearTokens,
} from './tokenStorage';
import { userFromToken } from './jwt';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const applyTokens = useCallback((tokens) => {
    setAccessToken(tokens.accessToken);
    setRefreshToken(tokens.refreshToken);
    const u = userFromToken(tokens.accessToken);
    setUser(u);
    return u;
  }, []);

  const signOut = useCallback(async () => {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        await authApi.logout(refreshToken);
      } catch {
        // best effort
      }
    }
    clearTokens();
    setUser(null);
  }, []);

  // Restore a session on reload using the stored refresh token.
  useEffect(() => {
    let active = true;
    async function bootstrap() {
      if (!getRefreshToken()) {
        setLoading(false);
        return;
      }
      try {
        const accessToken = await refreshSession();
        if (active) setUser(userFromToken(accessToken));
      } catch {
        clearTokens();
      } finally {
        if (active) setLoading(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  // React to a forced logout triggered deep in the API layer.
  useEffect(() => {
    const handler = () => setUser(null);
    window.addEventListener('medfast:logout', handler);
    return () => window.removeEventListener('medfast:logout', handler);
  }, []);

  const signIn = useCallback(
    async (email, password) => {
      const tokens = await authApi.login(email, password);
      return applyTokens(tokens);
    },
    [applyTokens]
  );

  const value = { user, loading, signIn, signOut };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
