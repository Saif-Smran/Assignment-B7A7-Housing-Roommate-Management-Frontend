"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ApiResponse, Role, User } from "@/interfaces";
import { logoutUser } from "@/lib/auth";

export interface AuthContextType {
  user: User | null;
  role: Role | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (userOrToken: User | string, maybeUser?: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refresh: () => Promise<void>;
  setUser: Dispatch<SetStateAction<User | null>>;
}

export type AuthContextValue = AuthContextType;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        setUser(null);
        return;
      }

      const payload = (await response.json()) as ApiResponse<User>;
      if (payload.success && payload.data) {
        setUser(payload.data);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();

    const handleAuthChange = () => {
      void refreshUser();
    };

    window.addEventListener("auth-state-changed", handleAuthChange);
    return () => {
      window.removeEventListener("auth-state-changed", handleAuthChange);
    };
  }, [refreshUser]);

  const login = useCallback((userOrToken: User | string, maybeUser?: User) => {
    const nextUser =
      typeof userOrToken === "string" ? (maybeUser ?? null) : userOrToken;
    setUser(nextUser);
    setIsLoading(false);
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
    } catch {
      // Proceed with local state cleanup even if network call fails.
    } finally {
      logoutUser();
      setUser(null);
      queryClient.clear();
    }
  }, [queryClient]);

  const value: AuthContextType = {
    user,
    role: user?.role ?? null,
    token: null,
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    logout,
    refreshUser,
    refresh: refreshUser,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
