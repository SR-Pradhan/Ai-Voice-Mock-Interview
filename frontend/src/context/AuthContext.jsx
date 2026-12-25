import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/client.js";

const AuthContext = createContext(null);

function readUser() {
  try {
    return JSON.parse(sessionStorage.getItem("authUser"));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem("authToken"));
  const [user, setUser] = useState(readUser);

  useEffect(() => {
    function handleSessionExpired() {
      sessionStorage.removeItem("authToken");
      sessionStorage.removeItem("authUser");
      setToken(null);
      setUser(null);
    }

    window.addEventListener("auth:expired", handleSessionExpired);
    return () => window.removeEventListener("auth:expired", handleSessionExpired);
  }, []);

  async function login(email, password) {
    const result = await api.login(email, password);
    sessionStorage.setItem("authToken", result.access_token);
    sessionStorage.setItem("authUser", JSON.stringify(result.user));
    setToken(result.access_token);
    setUser(result.user);
  }

  async function register(email, password) {
    await api.register(email, password);
    await login(email, password);
  }

  function logout() {
    sessionStorage.removeItem("authToken");
    sessionStorage.removeItem("authUser");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
