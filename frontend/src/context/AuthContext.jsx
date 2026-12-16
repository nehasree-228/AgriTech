import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('agritech_token');
    if (!token) {
      setLoading(false);
      return;
    }
    apiRequest('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => {
        localStorage.removeItem('agritech_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    localStorage.setItem('agritech_token', res.token);
    setUser(res.user);
    return res.user;
  }

  async function register(payload) {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: payload,
    });
    localStorage.setItem('agritech_token', res.token);
    setUser(res.user);
    return res.user;
  }

  async function updateProfile(payload) {
    const res = await apiRequest('/auth/me', {
      method: 'PUT',
      body: payload,
    });
    setUser(res.user);
    return res.user;
  }

  function logout() {
    localStorage.removeItem('agritech_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
