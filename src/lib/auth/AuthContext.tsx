"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi, usersApi } from "@/lib/api/endpoints";
import { tokenStore } from "@/lib/api/tokenStore";
import { permissionsFromToken } from "./jwt";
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
    tokenStore.set(auth.accessToken, auth.refreshToken);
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

  // Hidratação no carregamento: se há token, busca o perfil e extrai permissões do JWT.
  // O setState síncrono aqui é intencional e SSR-safe (partimos de "loading" e resolvemos no cliente).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const token = tokenStore.getAccessToken();
    if (!token) {
      setStatus("unauthenticated");
      return;
    }
    setPermissions(permissionsFromToken(token));
    usersApi
      .me()
      .then((me) => {
        setUser(me);
        // Reextrai permissões (o token pode ter sido renovado pelo client durante o /me).
        const fresh = tokenStore.getAccessToken();
        if (fresh) setPermissions(permissionsFromToken(fresh));
        setStatus("authenticated");
      })
      .catch(() => clearSession());
  }, [clearSession]);
  /* eslint-enable react-hooks/set-state-in-effect */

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
    const refreshToken = tokenStore.getRefreshToken();
    if (refreshToken) {
      try {
        await authApi.logout(refreshToken);
      } catch {
        /* logout best-effort */
      }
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
