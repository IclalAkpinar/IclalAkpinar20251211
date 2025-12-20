import { api } from './api';
import { LoginRequest, LoginResponse, RegisterRequest, User, UpdateProfileRequest } from '../models';

export const authService = {
  // Giriş
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', data);
    return response.data;
  },

  // Kayıt
  register: async (data: RegisterRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/register', data);
    return response.data;
  },

  // Profil bilgilerini getir
  getProfile: async (): Promise<User> => {
    const response = await api.get<User>('/users/profile');
    return response.data;
  },

  // Profil güncelle
  updateProfile: async (data: UpdateProfileRequest): Promise<User> => {
    const response = await api.put<User>('/users/profile', data);
    return response.data;
  },

  // Tüm kullanıcıları getir (Admin)
  getAllUsers: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/users');
    return response.data;
  },

  // Kullanıcı durumunu değiştir (Admin)
  toggleUserStatus: async (userId: number): Promise<User> => {
    const response = await api.put<User>(`/users/${userId}/status`);
    return response.data;
  },
};
