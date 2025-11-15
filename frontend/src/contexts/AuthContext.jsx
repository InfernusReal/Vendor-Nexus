import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { tokenStorage } from '../lib/httpClient';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | loading | authenticated | unauthenticated
  const [error, setError] = useState(null);

  const initialize = async () => {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      setStatus('unauthenticated');
      return;
    }

    try {
      setStatus('loading');
      const current = await authService.currentUser();
      setUser(current);
      setStatus('authenticated');
    } catch (err) {
      console.error(err);
      tokenStorage.setAccessToken(null);
      tokenStorage.setRefreshToken(null);
      setStatus('unauthenticated');
    }
  };

  useEffect(() => {
    initialize();
  }, []);

  const login = async (credentials) => {
    setStatus('loading');
    setError(null);
    try {
      const payload = await authService.login(credentials);
      setUser(payload?.user ?? null);
      setStatus('authenticated');
      return payload;
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Unable to login');
      setStatus('unauthenticated');
      throw err;
    }
  };

  const logout = async () => {
    const refresh = tokenStorage.getRefreshToken();
    await authService.logout(refresh);
    setUser(null);
    setStatus('unauthenticated');
  };

  const value = useMemo(
    () => ({
      user,
      status,
      error,
      isAuthenticated: status === 'authenticated',
      login,
      logout,
      refreshUser: initialize,
    }),
    [user, status, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
