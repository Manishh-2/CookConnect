import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../api/auth";

const PERSIST_KEY = "cookconnect_keep_logged_in";
const SESSION_KEY = "cookconnect_session_active";

function hasStoredSession() {
  return (
    localStorage.getItem(PERSIST_KEY) === "1" ||
    sessionStorage.getItem(SESSION_KEY) === "1"
  );
}

export default function AuthProvider({ children }) {
  const [shouldRestore] = useState(hasStoredSession);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(shouldRestore);

  useEffect(() => {
    if (!shouldRestore) return;
    getCurrentUser()
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem(PERSIST_KEY);
        sessionStorage.removeItem(SESSION_KEY);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [shouldRestore]);

  async function login(credentials) {
    const data = await loginUser(credentials);
    if (credentials.keepLoggedIn) {
      localStorage.setItem(PERSIST_KEY, "1");
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.removeItem(PERSIST_KEY);
      sessionStorage.setItem(SESSION_KEY, "1");
    }
    setUser(data.user);
  }

  async function register(details) {
    await registerUser(details);
  }

  async function logout() {
    await logoutUser();
    localStorage.removeItem(PERSIST_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  }

  function updateUser(nextUser) {
    setUser(nextUser);
  }

  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider
      value={{ user, loading, isAdmin, login, register, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
