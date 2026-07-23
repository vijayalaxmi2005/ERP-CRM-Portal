import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { db } from './db';
import type { User, Role } from './types';

interface AuthState {
  user: User | null;
  token: string | null;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string, remember: boolean) => { ok: boolean; error?: string };
  register: (data: { name: string; email: string; password: string; role: Role }) => { ok: boolean; error?: string };
  logout: () => void;
  hasRole: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const SESSION_KEY = 'erp_session';
const REMEMBER_KEY = 'erp_remember';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, token: null });

  useEffect(() => {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(REMEMBER_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as AuthState;
        const fresh = db.users.byId(parsed.user?.id || '');
        if (fresh) setState({ user: fresh, token: parsed.token });
      } catch {
        // ignore
      }
    }
  }, []);

  const login = (email: string, password: string, remember: boolean) => {
    const user = db.users.byEmail(email);
    if (!user) return { ok: false, error: 'No account found with this email.' };
    if (!user.active) return { ok: false, error: 'This account has been deactivated.' };
    if (user.password !== password) return { ok: false, error: 'Incorrect password. Please try again.' };
    const token = btoa(`${user.id}:${Date.now()}`);
    const session: AuthState = { user, token };
    if (remember) localStorage.setItem(REMEMBER_KEY, JSON.stringify(session));
    else sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setState(session);
    return { ok: true };
  };

  const register = (data: { name: string; email: string; password: string; role: Role }) => {
    const existing = db.users.byEmail(data.email);
    if (existing) return { ok: false, error: 'An account with this email already exists.' };
    const user = db.users.create({
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
      active: true,
    });
    const token = btoa(`${user.id}:${Date.now()}`);
    const session: AuthState = { user, token };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setState(session);
    return { ok: true };
  };

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(REMEMBER_KEY);
    setState({ user: null, token: null });
  };

  const hasRole = (...roles: Role[]) => (state.user ? roles.includes(state.user.role) : false);

  return <AuthContext.Provider value={{ ...state, login, register, logout, hasRole }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
