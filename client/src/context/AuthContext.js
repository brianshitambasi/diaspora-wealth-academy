import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem('dwa_user');
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem('dwa_token') || '');

  const login = (payload) => {
    const { token: t, user: u } = payload;
    if (t) localStorage.setItem('dwa_token', t);
    if (u) localStorage.setItem('dwa_user', JSON.stringify(u));
    setToken(t || '');
    setUser(u || null);
  };

  const logout = () => {
    localStorage.removeItem('dwa_token');
    localStorage.removeItem('dwa_user');
    setToken('');
    setUser(null);
  };

  useEffect(() => {
    if (!token) return;
    let active = true;
    api.get('/auth/me')
      .then((res) => {
        if (active && res.data?.user) {
          localStorage.setItem('dwa_user', JSON.stringify(res.data.user));
          setUser(res.data.user);
        }
      })
      .catch(() => {
        // token expired/invalid — clear silently
        if (active) logout();
      });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
