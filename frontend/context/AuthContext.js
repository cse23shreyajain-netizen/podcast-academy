"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getMe, loginUser, registerUser, logoutUser } from "../services/authService";
import { deleteCurrentAccount } from "../services/userService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Page load pe check: cookie valid hai?
  useEffect(() => {
    getMe()
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await loginUser(credentials);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async (data) => {
    const res = await registerUser(data);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
  const res = await getMe();
  setUser(res.data.user);
}, []);

  const deleteAccount = useCallback(async (confirmation) => {
    const res = await deleteCurrentAccount(confirmation);
    setUser(null);
    return res;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);