import { api } from './api';
import { Account, AccountDetail, CreateAccountRequest } from '../models';

export const accountService = {
  // Kullanıcının hesaplarını getir
  getMyAccounts: async (): Promise<Account[]> => {
    const response = await api.get<Account[]>('/accounts');
    return response.data;
  },

  // Hesap detayı getir
  getAccountDetail: async (accountId: number): Promise<AccountDetail> => {
    const response = await api.get<AccountDetail>(`/accounts/${accountId}`);
    return response.data;
  },

  // Yeni hesap oluştur
  createAccount: async (data: CreateAccountRequest): Promise<Account> => {
    const response = await api.post<Account>('/accounts', data);
    return response.data;
  },

  // Hesap durumunu değiştir
  toggleAccountStatus: async (accountId: number): Promise<Account> => {
    const response = await api.put<Account>(`/accounts/${accountId}/status`);
    return response.data;
  },

  // Hesap numarası ile ara
  searchByAccountNumber: async (accountNumber: string): Promise<Account> => {
    const response = await api.get<Account>(`/accounts/search/${accountNumber}`);
    return response.data;
  },

  // Tüm hesapları getir (Admin)
  getAllAccounts: async (): Promise<Account[]> => {
    const response = await api.get<Account[]>('/accounts/all');
    return response.data;
  },
};
