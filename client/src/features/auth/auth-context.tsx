// Client-side auth state. Holds the current user (or null) and exposes login,
// signup, and logout. On mount it asks the server who the user is via
// GET /api/auth/me, restoring the session from the httpOnly cookie after a reload.
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import type { LoginInput, PublicUser, SignupInput } from '@kicks/shared';

import { ApiError, api } from '@/lib/api';

interface AuthContextValue {
  user: PublicUser | null;
  /** True until the initial session check resolves. */
  loading: boolean;
  login: (input: LoginInput) => Promise<void>;
  signup: (input: SignupInput) => Promise<void>;
  logout: () => Promise<void>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthResponse {
  user: PublicUser;
}

export function AuthProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadSession(): Promise<void> {
      try {
        const { user: current } = await api.get<AuthResponse>('/auth/me');
        if (active) setUser(current);
      } catch (error) {
        // 401 simply means "not logged in" — anything else we also treat as logged out.
        if (active && !(error instanceof ApiError)) {
          console.error('[auth] failed to restore session', error);
        }
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (input: LoginInput): Promise<void> => {
    const { user: current } = await api.post<AuthResponse>('/auth/login', input);
    setUser(current);
  }, []);

  const signup = useCallback(async (input: SignupInput): Promise<void> => {
    const { user: current } = await api.post<AuthResponse>('/auth/signup', input);
    setUser(current);
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    await api.post('/auth/logout');
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, signup, logout }),
    [user, loading, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
