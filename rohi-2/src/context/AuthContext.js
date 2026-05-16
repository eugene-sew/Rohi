import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, saveTokens, clearTokens, getAccessToken, setSessionExpiredHandler } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  // On mount: restore session + register session-expiry handler so the API
  // layer can call logout() if the refresh token itself is expired
  useEffect(() => {
    restoreSession();
    setSessionExpiredHandler(() => {
      setUser(null);
      showToast('Your session has expired. Please log in again.', 'warning');
    });
  }, []);

  const restoreSession = async () => {
    try {
      const token = await getAccessToken();
      if (token) {
        const response = await authAPI.me();
        setUser(response.data);
      }
    } catch {
      // Token expired or invalid — clear it out
      await clearTokens();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await authAPI.login(email, password);
    await saveTokens(response.data.access_token, response.data.refresh_token);
    setUser(response.data.user);
    return response.data.user;
  };

  const logout = async () => {
    await clearTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
