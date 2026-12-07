import { useCallback, useEffect, useMemo, useState } from "react";
import { authApi, SESSION_EXPIRED_EVENT, tokenStorage } from "../api";
import { useToast } from "../hooks/useToast";
import { AuthContext } from "./authContext";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => tokenStorage.get() !== null);
  const toast = useToast();

  const logout = useCallback(() => {
    tokenStorage.remove();
    setUser(null);
  }, []);

  useEffect(() => {
    if (tokenStorage.get() === null) {
      return undefined;
    }

    let isActive = true;
    authApi
      .getCurrentUser()
      .then((data) => isActive && setUser(data))
      .catch(() => isActive && logout())
      .finally(() => isActive && setIsLoading(false));

    return () => {
      isActive = false;
    };
  }, [logout]);

  useEffect(() => {
    const handleSessionExpired = () => {
      logout();
      toast.info("Sesi login berakhir. Silakan masuk kembali.");
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, [logout, toast]);

  const login = useCallback(
    async (identitas, password, { remember = true } = {}) => {
      const result = await authApi.login(identitas, password);
      tokenStorage.set(result.token, { remember });
      setUser(result.user);
      return result.user;
    },
    [],
  );

  const refreshUser = useCallback(async () => {
    const data = await authApi.getCurrentUser();
    setUser(data);
    return data;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isKetua: user?.peran === "ketua",
      login,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
