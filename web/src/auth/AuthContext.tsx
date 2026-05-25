import React, { createContext, useContext, useEffect, useState } from "react";
import { fetchMe } from "../api/endpoints";
import type { User } from "../api/types";

type AuthState = {
  user: User | null;
  loading: boolean;
  setToken: (token: string, user: User) => void;
  logout: () => void;
};

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("diary_token");
    if (!token) {
      setLoading(false);
      return;
    }
    fetchMe()
      .then((u) => setUser(u))
      .catch(() => localStorage.removeItem("diary_token"))
      .finally(() => setLoading(false));
  }, []);

  const setToken = (token: string, u: User) => {
    localStorage.setItem("diary_token", token);
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("diary_token");
    setUser(null);
    window.location.href = "/login";
  };

  return <Ctx.Provider value={{ user, loading, setToken, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}
