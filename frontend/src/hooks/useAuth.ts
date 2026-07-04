import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "@/lib/api";
import type { User, LoginCredentials, RegisterCredentials, AuthResponse } from "@/types";

const TOKEN_KEY = "labconnect_token";
const USER_KEY = "labconnect_user";

export function useAuth() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const getStoredUser = (): User | null => {
    try {
      const stored = localStorage.getItem(USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  };

  const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);

  const isAuthenticated = (): boolean => !!getToken();

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      setIsLoading(true);
      try {
        const { data } = await api.post<AuthResponse>("/auth/login", credentials);
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));

        toast.success(`Selamat datang, ${data.user.name}!`);

        if (data.user.role === "ADMIN") {
          navigate("/admin");
        } else {
          navigate("/dashboard");
        }
        return data;
      } catch (err: unknown) {
        const errorMsg =
          (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
          "Terjadi kesalahan saat login";
        toast.error(errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [navigate]
  );

  const register = useCallback(
    async (credentials: RegisterCredentials) => {
      setIsLoading(true);
      try {
        const { data } = await api.post<AuthResponse>("/auth/register", credentials);
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        toast.success("Registrasi berhasil! Selamat datang di LabConnect FST.");
        navigate("/dashboard");
        return data;
      } catch (err: unknown) {
        const errorMsg =
          (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
          "Terjadi kesalahan saat registrasi";
        toast.error(errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [navigate]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    toast.success("Anda telah keluar dari sistem");
    navigate("/login");
  }, [navigate]);

  return {
    user: getStoredUser(),
    token: getToken(),
    isAuthenticated: isAuthenticated(),
    isLoading,
    login,
    register,
    logout,
  };
}
