import { createContext, useMemo, useState } from 'react';
import { logoutApi } from '../api/auth.api';

export const AuthContext = createContext(null);
const STORAGE_KEY = 'sti_travel_auth';

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY)) || { token: null, user: null };
      if (parsed?.tokenExpiresAt && Date.now() > parsed.tokenExpiresAt) {
        localStorage.removeItem(STORAGE_KEY);
        return { token: null, user: null };
      }
      return parsed;
    } catch {
      return { token: null, user: null };
    }
  });

  const value = useMemo(
    () => ({
      ...auth,
      login: (payload) => {
        setAuth(payload);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      },
      logout: async () => {
        try {
          await logoutApi();
        } catch (_error) {
          // noop
        }
        setAuth({ token: null, user: null });
        localStorage.removeItem(STORAGE_KEY);
      },
    }),
    [auth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
