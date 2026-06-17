import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("currentUser"));
    } catch (e) {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  const API_URLS = [
    import.meta.env.VITE_API_URL,
    "https://passwordmanager-mbje.onrender.com",
    "http://localhost:3001"
  ].filter(Boolean);

  const API = API_URLS[0];

  // Helper function to try multiple API URLs
  const fetchWithFallback = async (endpoint, options = {}) => {
    for (const baseUrl of API_URLS) {
      try {
        const url = `${baseUrl}${endpoint}`;
        const response = await fetch(url, options);
        return response; // Return successful response
      } catch (error) {
        console.warn(`Failed to fetch from ${baseUrl}, trying next...`, error);
        continue; // Try next URL
      }
    }
    throw new Error('All API endpoints failed');
  };

  // verify token on mount
  useEffect(() => {
    let mounted = true;
    const verify = async () => {
      const t = localStorage.getItem("token");
      if (!t) {
        if (mounted) setLoading(false);
        return;
      }
      try {
        const res = await fetchWithFallback('/auth/me', {
          headers: { Authorization: `Bearer ${t}` },
        });
        if (!res.ok) {
          localStorage.removeItem("token");
          localStorage.removeItem("currentUser");
          if (mounted) {
            setUser(null);
            setToken(null);
          }
        } else {
          const data = await res.json();
          if (mounted) {
            setUser(data.user);
            setToken(t);
            localStorage.setItem("currentUser", JSON.stringify(data.user));
            localStorage.setItem("token", t);
          }
        }
      } catch (err) {
        // network error - clear
        localStorage.removeItem("token");
        localStorage.removeItem("currentUser");
        if (mounted) {
          setUser(null);
          setToken(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    verify();
    return () => (mounted = false);
  }, [API]);

  const login = async ({ username, password }) => {
    const res = await fetchWithFallback('/auth/login', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const contentType = res.headers.get("content-type") || "";
    let data;
    if (contentType.includes("application/json")) {
      data = await res.json();
    } else {
      // response was not JSON (could be HTML error page)
      const text = await res.text();
      data = { error: text };
    }
    if (!res.ok) throw new Error(data.error || "Login failed");
    localStorage.setItem("token", data.token);
    localStorage.setItem("currentUser", JSON.stringify(data.user));
    setUser(data.user);
    setToken(data.token);
    return data;
  };

  const signup = async ({ username, password }) => {
    const res = await fetchWithFallback('/auth/signup', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const contentType = res.headers.get("content-type") || "";
    let data;
    if (contentType.includes("application/json")) {
      data = await res.json();
    } else {
      const text = await res.text();
      data = { error: text };
    }
    if (!res.ok) throw new Error(data.error || "Signup failed");
    localStorage.setItem("token", data.token);
    localStorage.setItem("currentUser", JSON.stringify(data.user));
    setUser(data.user);
    setToken(data.token);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, signup, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;
