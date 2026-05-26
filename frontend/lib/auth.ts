"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "./api";

export type AuthUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};

const TOKEN_KEY = "crm_token";
const USER_KEY = "crm_user";

export function setSession(token: string, user: AuthUser) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("crm-auth-change"));
}

export function clearSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("crm-auth-change"));
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setUser(getStoredUser());
    setHydrated(true);
    const onChange = () => setUser(getStoredUser());
    window.addEventListener("crm-auth-change", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("crm-auth-change", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const r = await api.post<{ access_token: string; user: AuthUser }>(
      "/auth/login",
      { email, password },
    );
    setSession(r.data.access_token, r.data.user);
    return r.data.user;
  }, []);

  const register = useCallback(
    async (email: string, password: string, name?: string) => {
      const r = await api.post<{ access_token: string; user: AuthUser }>(
        "/auth/register",
        { email, password, name },
      );
      setSession(r.data.access_token, r.data.user);
      return r.data.user;
    },
    [],
  );

  const logout = useCallback(() => {
    clearSession();
  }, []);

  return { user, hydrated, login, register, logout };
}
