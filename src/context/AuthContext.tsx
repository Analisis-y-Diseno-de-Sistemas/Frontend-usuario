import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Usuario, AuthState } from '../types';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    usuario: null,
    token: null,
    isAuthenticated: false,
  });

  useEffect(() => {
    const token = localStorage.getItem('fp_token');
    const raw = localStorage.getItem('fp_usuario');
    if (token && raw) {
      try {
        const usuario = JSON.parse(raw) as Usuario;
        setState({ token, usuario, isAuthenticated: true });
      } catch {
        localStorage.clear();
      }
    }
  }, []);

  const login = useCallback(async (email: string, _password: string) => {
  const usuarios: Record<string, Usuario> = {
    'compras@fairplay.bo': {
      idUsuario: 1,
      nombre: 'Marcela Bonilla',
      email: email,
      rol: 'Compras',
    },
    'finanzas@fairplay.bo': {
      idUsuario: 2,
      nombre: 'Damaris Cuba',
      email: email,
      rol: 'Finanzas',
    },
    'gerencia@fairplay.bo': {
      idUsuario: 3,
      nombre: 'Fabricio Echeverria',
      email: email,
      rol: 'Gerencia',
    },
  
  };

  const usuario = usuarios[email];
  if (!usuario) throw new Error('Usuario no encontrado');

  const token = 'mock-token-123';
  localStorage.setItem('fp_token', token);
  localStorage.setItem('fp_usuario', JSON.stringify(usuario));
  setState({ token, usuario, isAuthenticated: true });
}, []);
  /* este para conectarlo a la BD
  const login = useCallback(async (email: string, password: string) => {
    const res = await authService.login(email, password);
    const { token, usuario } = res.data.data as { token: string; usuario: Usuario };
    localStorage.setItem('fp_token', token);
    localStorage.setItem('fp_usuario', JSON.stringify(usuario));
    setState({ token, usuario, isAuthenticated: true });
  }, []); */
  const logout = useCallback(() => {
    localStorage.removeItem('fp_token');
    localStorage.removeItem('fp_usuario');
    setState({ token: null, usuario: null, isAuthenticated: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};