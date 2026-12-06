"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi, usersApi } from "@/lib/api/endpoints";
import { tokenStore } from "@/lib/api/tokenStore";
import type { AuthResponse, UserDto } from "@/lib/api/types";

type Status = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: UserDto | null;
  permissions: string[];
  status: Status;
  hasPermission: (permission: string) => boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>("loading");

  const applySession = useCallback((auth: AuthResponse) => {
    tokenStore.set(auth.accessToken);
    setUser(auth.user);
    setPermissions(auth.permissions);
    setStatus("authenticated");
  }, []);

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setPermissions([]);
    setStatus("unauthenticated");
  }, []);

  // Hidratação no carregamento (A3): o access token não persiste, então tentamos renovar a
  // sessão pelo cookie HttpOnly (/auth/refresh). Sucesso = sessão completa (access + user +
  // permissões) sem round-trip extra; falha = não autenticado.
  useEffect(() => {
    authApi
      .refresh()
      .then((session) => applySession(session))
      .catch(() => setStatus("unauthenticated"));
  }, [applySession]);

  const login = useCallback(
    async (email: string, password: string) => applySession(await authApi.login(email, password)),
    [applySession]
  );

  const register = useCallback(
    async (fullName: string, email: string, password: string) =>
      applySession(await authApi.register(fullName, email, password)),
    [applySession]
  );

  const logout = useCallback(async () => {
    try {
      // O backend revoga o refresh e limpa o cookie HttpOnly.
      await authApi.logout();
    } catch {
      /* logout best-effort */
    }
    clearSession();
  }, [clearSession]);

  const refreshProfile = useCallback(async () => {
    const me = await usersApi.me();
    setUser(me);
  }, []);

  const hasPermission = useCallback((permission: string) => permissions.includes(permission), [permissions]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, permissions, status, hasPermission, login, register, logout, refreshProfile }),
    [user, permissions, status, hasPermission, login, register, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider>.");
  return ctx;
}
