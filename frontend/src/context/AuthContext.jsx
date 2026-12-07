import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getCurrentUser, signIn, signUp } from "../services/authApi.js";

const TOKEN_STORAGE_KEY = "feedback-auth-token";
const AuthContext = createContext(null);

function readToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch (error) {
    console.error("Could not read the sign-in session:", error);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [initialToken] = useState(readToken);
  const [token, setToken] = useState(initialToken);
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(Boolean(initialToken));
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    if (!token) {
      setIsInitializing(false);
      return undefined;
    }

    let active = true;
    getCurrentUser(token)
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser);
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken(null);
        } else {
          setSessionError(error.message);
        }
      })
      .finally(() => {
        if (active) setIsInitializing(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const authenticate = useCallback(async (action, credentials) => {
    const result = await action(credentials);
    localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
    setSessionError("");
    setToken(result.token);
    setUser(result.user);
  }, []);

  const login = useCallback(
    (credentials) => authenticate(signIn, credentials),
    [authenticate],
  );
  const register = useCallback(
    (credentials) => authenticate(signUp, credentials),
    [authenticate],
  );
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setSessionError("");
  }, []);

  const value = useMemo(
    () => ({ token, user, isInitializing, sessionError, login, register, logout }),
    [token, user, isInitializing, sessionError, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
