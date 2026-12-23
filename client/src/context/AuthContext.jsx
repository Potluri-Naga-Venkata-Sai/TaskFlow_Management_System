import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { TOKEN_STORAGE_KEY } from '../services/api';
import {
  registerUser,
  loginUser,
  loginAsGuest,
  fetchCurrentUser,
  updateUserProfile,
  requestPasswordReset,
  confirmPasswordReset,
} from '../services/authService';
import { clearTaskCaches } from '../hooks/useTasks';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    try {
      return window.localStorage.getItem(TOKEN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [authLoading, setAuthLoading] = useState(() => {
    try {
      return Boolean(window.localStorage.getItem(TOKEN_STORAGE_KEY));
    } catch {
      return false;
    }
  });

  // Restore user session from MongoDB on page load if token exists
  useEffect(() => {
    let active = true;
    async function restoreSession() {
      if (!token) {
        setAuthLoading(false);
        return;
      }
      try {
        const profile = await fetchCurrentUser();
        if (active) setUser(profile);
      } catch {
        // Token invalid/expired — clear cleanly
        try {
          window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        } catch {
          // ignore
        }
        if (active) {
          setToken('');
          setUser(null);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, [token]);

  const persistSession = useCallback((nextToken, nextUser) => {
    clearTaskCaches();
    window.localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const res = await loginUser(credentials);
      persistSession(res.data.token, res.data.user);
      return res;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const res = await registerUser(payload);
      persistSession(res.data.token, res.data.user);
      return res;
    },
    [persistSession]
  );

  const guestLogin = useCallback(async () => {
    const res = await loginAsGuest();
    persistSession(res.data.token, res.data.user);
    return res;
  }, [persistSession]);

  const logout = useCallback(() => {
    clearTaskCaches();
    try {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
    setToken('');
    setUser(null);
  }, []);

  const saveProfile = useCallback(async (payload) => {
    const res = await updateUserProfile(payload);
    setUser(res.data);
    return res;
  }, []);

  const forgotPassword = useCallback(async (email) => {
    return requestPasswordReset(email);
  }, []);

  const resetPassword = useCallback(async (payload) => {
    return confirmPasswordReset(payload);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        authLoading,
        login,
        register,
        guestLogin,
        logout,
        saveProfile,
        forgotPassword,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
