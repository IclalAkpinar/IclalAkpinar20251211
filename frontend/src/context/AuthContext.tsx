import React, { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react';
import { User, LoginRequest, RegisterRequest, LoginResponse } from '../models';
import { authService } from '../services';
import { message } from 'antd';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const authChecked = useRef(false); // Sadece bir kere çalışsın

  // Logout fonksiyonunu useCallback ile tanımla (dependency olarak kullanılabilsin)
  const clearAuth = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }, []);

  // Uygulama başladığında localStorage'dan kullanıcı bilgilerini al ve TOKEN GEÇERLİLİĞİNİ KONTROL ET
  useEffect(() => {
    const initAuth = async () => {
      // Zaten kontrol edildiyse tekrar çalışma
      if (authChecked.current) return;
      authChecked.current = true;

      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          // Önce localStorage'dan yükle
          setToken(storedToken);
          setUser(JSON.parse(storedUser));

          // Sonra API'den token geçerliliğini kontrol et (tek bir istek)
          const freshUser = await authService.getProfile();
          setUser(freshUser);
          localStorage.setItem('user', JSON.stringify(freshUser));
        } catch {
          // Token geçersizse temizle
          clearAuth();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [clearAuth]);

  const handleAuthSuccess = (response: LoginResponse) => {
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
  };

  const login = async (data: LoginRequest) => {
    try {
      const response = await authService.login(data);
      handleAuthSuccess(response);
      message.success('Giriş başarılı!');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err.response?.data?.message || 'Giriş başarısız!');
      throw error;
    }
  };

  const register = async (data: RegisterRequest) => {
    try {
      const response = await authService.register(data);
      handleAuthSuccess(response);
      message.success('Kayıt başarılı!');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err.response?.data?.message || 'Kayıt başarısız!');
      throw error;
    }
  };

  const logout = () => {
    clearAuth();
    message.success('Çıkış yapıldı');
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token,
    isAdmin: user?.role === 'Admin',
    loading,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
