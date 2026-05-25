import React, { createContext, useContext, useEffect, useState } from "react";
import { fetchMe } from "../api/endpoints";
import { getToken, setToken as persistToken } from "../api/client";
import type { User } from "../api/types";

type AuthState = {
  user: User | null;
  loading: boolean;
  setToken: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
};

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const token = await getToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const u = await fetchMe();
        setUser(u);
      } catch {
        await persistToken(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const setToken = async (token: string, u: User) => {
    await persistToken(token);
    setUser(u);
  };

  const logout = async () => {
    await persistToken(null);
    setUser(null);
  };

  return <Ctx.Provider value={{ user, loading, setToken, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}
