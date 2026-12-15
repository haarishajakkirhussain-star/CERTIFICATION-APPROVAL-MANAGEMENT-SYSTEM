
import React, { createContext, useState, useMemo, useContext } from "react";

const AuthContext = createContext(null);
const STORAGE_KEY = "cams_session";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
    } catch {
      return null;
    }
  });

  function signIn(data) {
    const next = {
      token: data.token,
      user: data.user
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSession(next);
  }

  function signOut() {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }

  const value = useMemo(() => ({
    token: session?.token || null,
    user: session?.user || null,
    signIn,
    signOut
  }), [session]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return value;
}
