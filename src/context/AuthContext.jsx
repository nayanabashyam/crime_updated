import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";

const AuthContext = createContext({
  user: null,
  loading: true,
  login: () => {},
  bypassLogin: () => {},
  loginWithCredentials: () => {},
  logout: () => {},
  setUser: () => {}
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = () => {
    const callbackUrl = encodeURIComponent(`${window.location.origin}/auth/callback`);
    window.location.href = `https://demobackend.emergentagent.com/auth/v1/authorize?provider=google&redirect_to=${callbackUrl}`;
  };

  const loginWithCredentials = async (email, password, name = "") => {
    try {
      setLoading(true);
      const res = await api.post("/auth/login-credentials", { email, password, name });
      setUser(res.data);
      return { success: true };
    } catch (e) {
      console.error("Credentials login failed", e);
      return { success: false, error: e.response?.data?.error || "Invalid credentials" };
    } finally {
      setLoading(false);
    }
  };

  const bypassLogin = async () => {
    try {
      setLoading(true);
      const res = await api.post("/auth/bypass");
      setUser(res.data);
    } catch (e) {
      console.error("Sandbox login failed", e);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      console.error("Logout request failed", e);
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, bypassLogin, loginWithCredentials, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
