import { useCallback, useEffect, useMemo, useState } from "react";
import { authApi, SESSION_EXPIRED_EVENT, tokenStorage } from "../api";
import { AuthContext } from "./authContext";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Status loading hanya aktif jika ada token tersimpan yang perlu diverifikasi ke server.
  const [isLoading, setIsLoading] = useState(() => tokenStorage.get() !== null);

  const logout = useCallback(() => {
    tokenStorage.remove();
    setUser(null);
  }, []);

  // Memulihkan sesi dari token tersimpan saat aplikasi pertama kali dibuka.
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

  // Mengeluarkan pengguna secara otomatis ketika server menolak token.
  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, logout);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, logout);
  }, [logout]);

  const login = useCallback(
    async (identitas, password, { remember = true } = {}) => {
      const result = await authApi.login(identitas, password);
      tokenStorage.set(result.token, { remember });
      setUser(result.user);
      return result.user;
    },
    [],
  );

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isKetua: user?.peran === "ketua",
      login,
      logout,
    }),
    [user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
