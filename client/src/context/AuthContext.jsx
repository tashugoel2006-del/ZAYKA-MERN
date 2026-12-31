
import { createContext, useContext, useEffect, useState } from "react";
import api from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore login session when the app opens
  useEffect(() => {
    async function checkSession() {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user || response.data.data || null);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    checkSession();
  }, []);

  async function register(userData) {
    const response = await api.post("/auth/register", userData);
    setUser(response.data.user || response.data.data);
    return response.data;
  }

  async function login(credentials) {
    const response = await api.post("/auth/login", credentials);
    setUser(response.data.user || response.data.data);
    return response.data;
  }

  async function logout() {
    await api.post("/auth/logout");
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
