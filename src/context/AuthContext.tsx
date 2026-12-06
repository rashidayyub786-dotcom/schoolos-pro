import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { call, isLive, type SessionUser } from '../lib/api';
import { currentUser } from '../data/school';

interface AuthState {
  user: SessionUser | null;
  token: string | undefined;
  mustChangePin: boolean;
  login: (username: string, pin: string) => Promise<void>;
  changePin: (newPin: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);
const KEY = 'schoolos-session';

function loadSaved(): { user: SessionUser; token: string } | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}

const demoUser: SessionUser = { username: 'demo', name: currentUser.name, role: 'principal', campus: 'All' };

export function AuthProvider({ children }: { children: ReactNode }) {
  const saved = loadSaved();
  const [user, setUser] = useState<SessionUser | null>(saved?.user ?? null);
  const [token, setToken] = useState<string | undefined>(saved?.token);
  const [mustChangePin, setMustChange] = useState(false);

  const login = useCallback(async (username: string, pin: string) => {
    if (!isLive) {
      if (!username.trim() || !pin.trim()) throw new Error('Demo mode: type any user name and PIN');
      sessionStorage.setItem(KEY, JSON.stringify({ user: demoUser, token: '' }));
      setUser(demoUser);
      return;
    }
    const res = await call<{ ok: boolean; token: string; user: SessionUser; mustChangePin: boolean }>('login', { username, pin });
    sessionStorage.setItem(KEY, JSON.stringify({ user: res.user, token: res.token }));
    setToken(res.token);
    setUser(res.user);
    setMustChange(res.mustChangePin);
  }, []);

  const changePin = useCallback(
    async (newPin: string) => {
      await call('changePin', { newPin }, token);
      setMustChange(false);
    },
    [token],
  );

  const logout = useCallback(() => {
    sessionStorage.removeItem(KEY);
    setUser(null);
    setToken(undefined);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, mustChangePin, login, changePin, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
