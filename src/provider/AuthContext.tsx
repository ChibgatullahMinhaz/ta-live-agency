import React, { useEffect, useState, useMemo, useCallback } from "react";
import api from "../services/api.service";
import type { IUser } from "../types/auth.types";
import { AuthContext } from "./authContext";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  const setAuth = useCallback((userData: IUser, accessToken: string) => {
    setUser(userData);
    setToken(accessToken);
    api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
    setLoading(false);
  }, []);

  const fetchMe = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/auth/me");
      if (data.success) {
        setAuth(data.data.user, data.data.token);
      }
    } catch {
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, [setAuth]);

  useEffect(() => {
    void Promise.resolve().then(fetchMe);
  }, [fetchMe]);

  const logout = useCallback(async () => {
    try {
      setLoading(true);
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setUser(null);
      setToken(null);
      delete api.defaults.headers.common["Authorization"];
      setLoading(false);
      window.location.href = "/agency/login";
    }
  }, []);

  const contextValue = useMemo(
    () => ({ user, isAuthenticated: !!user, loading, setAuth, logout, token }),
    [user, loading, logout, setAuth, token],
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};
