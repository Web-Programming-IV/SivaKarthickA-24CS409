import { createContext, useContext, useEffect, useState } from "react";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../services/api.js";

const AuthContext = createContext(null);

/**
 * Stores authenticated user profile in React memory only.
 * The JWT itself stays inside an HttpOnly cookie managed by the server,
 * preventing client-side JavaScript (and XSS) from reading the token.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const result = await getCurrentUser();
        setUser(result.user || null);
      } catch {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    restoreSession();
  }, []);

  const register = async (payload) => {
    const result = await registerUser(payload);
    setUser(result.user);
    return result;
  };

  const login = async (payload) => {
    const result = await loginUser(payload);
    setUser(result.user);
    return result;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        authLoading,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
