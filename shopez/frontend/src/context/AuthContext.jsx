import { createContext, useContext, useState } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('shopez_user'));
    } catch {
      return null;
    }
  });

  const save = ({ token, user: u }) => {
    localStorage.setItem('shopez_token', token);
    localStorage.setItem('shopez_user', JSON.stringify(u));
    setUser(u);
    return u;
  };

  const login = async (email, password) =>
    save(await api('/auth/login', { method: 'POST', body: { email, password } }));
  const register = async (form) =>
    save(await api('/auth/register', { method: 'POST', body: form }));
  const logout = () => {
    localStorage.removeItem('shopez_token');
    localStorage.removeItem('shopez_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>
  );
}
