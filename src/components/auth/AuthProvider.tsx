"use client";
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { clearCart } from "@/store/cartSlice";
import { STORAGE_KEY } from "@/store/store";
import { apiFetch, isAbortError } from "@/lib/api-client";

interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, redirect?: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const dispatch = useDispatch();

  const fetchUser = useCallback(async (signal?: AbortSignal) => {
    try {
      const data = await apiFetch<{ user: User }>("/api/auth/me", {
        signal,
        retries: 0,
      });
      setUser(data.user);
    } catch (err) {
      if (isAbortError(err)) return;
      setUser(null);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchUser(controller.signal);
    return () => controller.abort();
  }, [fetchUser]);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    const interval = setInterval(async () => {
      try {
        await apiFetch("/api/auth/me", { signal: controller.signal, retries: 0 });
      } catch (err) {
        if (!isAbortError(err)) setUser(null);
      }
    }, 5 * 60 * 1000);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [user]);

  const login = async (email: string, password: string, redirect = "/") => {
    const data = await apiFetch<{ user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setUser(data.user);
    router.push(redirect);
  };

  const signup = async (name: string, email: string, password: string) => {
    const data = await apiFetch<{ user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
    setUser(data.user);
    router.push("/");
  };

  const logout = async () => {
    try {
      await apiFetch("/api/auth/me", { method: "DELETE" });
    } catch {
      // Clear local session state even if server request fails
    } finally {
      setUser(null);
      dispatch(clearCart());
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      router.push("/");
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
