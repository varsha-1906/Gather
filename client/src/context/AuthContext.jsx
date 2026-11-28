import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api.js";

const AuthContext = createContext(null);

function savedToken() {
  try {
    return localStorage.getItem("gather-token") || "";
  } catch {
    return "";
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(savedToken);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    if (!token) {
      setUser(null);
      setLoading(false);
      return () => { active = false; };
    }

    setLoading(true);
    setLoadError("");
    api.currentUser(token)
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser);
      }).catch((requestError) => {
        if (!active) return;
        if (requestError.status === 401) {
          try {
            localStorage.removeItem("gather-token");
          } catch {
            // Authentication still clears in memory when storage is unavailable.
          }
          setToken("");
          setUser(null);
          return;
        }
        setLoadError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [token]);

  const acceptCredentials = useCallback(({ user: authenticatedUser, token: accessToken }) => {
    setLoadError("");
    try {
      localStorage.setItem("gather-token", accessToken);
    } catch {
      // The current page remains signed in; reloading will require signing in again.
    }
    setUser(authenticatedUser);
    setToken(accessToken);
  }, []);

  const login = useCallback(async (credentials) => {
    acceptCredentials(await api.login(credentials));
  }, [acceptCredentials]);

  const register = useCallback(async (details) => {
    acceptCredentials(await api.register(details));
  }, [acceptCredentials]);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem("gather-token");
    } catch {
      // Clearing in-memory credentials is sufficient for this page.
    }
    setUser(null);
    setToken("");
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, loadError, login, register, logout }),
    [user, token, loading, loadError, login, register, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
