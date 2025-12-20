import { api } from './api';
import { 
  Transaction, 
  TransferRequest, 
  DepositWithdrawRequest, 
  TransactionFilter,
  PaginatedResponse 
} from '../models';

export const transactionService = {
  // Kullanıcının işlemlerini getir
  getMyTransactions: async (filter: TransactionFilter): Promise<PaginatedResponse<Transaction>> => {
    const params = new URLSearchParams();
    if (filter.accountId) params.append('accountId', filter.accountId.toString());
    if (filter.startDate) params.append('startDate', filter.startDate);
    if (filter.endDate) params.append('endDate', filter.endDate);
    if (filter.transactionType) params.append('transactionType', filter.transactionType);
    params.append('page', filter.page.toString());
    params.append('pageSize', filter.pageSize.toString());

    const response = await api.get<PaginatedResponse<Transaction>>(`/transactions?${params.toString()}`);
    return response.data;
  },

  // Para transferi
  transfer: async (data: TransferRequest): Promise<Transaction> => {
    const response = await api.post<Transaction>('/transactions/transfer', data);
    return response.data;
  },

  // Para yatırma
  deposit: async (data: DepositWithdrawRequest): Promise<Transaction> => {
    const response = await api.post<Transaction>('/transactions/deposit', data);
    return response.data;
  },

  // Para çekme
  withdraw: async (data: DepositWithdrawRequest): Promise<Transaction> => {
    const response = await api.post<Transaction>('/transactions/withdraw', data);
    return response.data;
  },

  // Tüm işlemleri getir (Admin)
  getAllTransactions: async (filter: TransactionFilter): Promise<PaginatedResponse<Transaction>> => {
    const params = new URLSearchParams();
    if (filter.startDate) params.append('startDate', filter.startDate);
    if (filter.endDate) params.append('endDate', filter.endDate);
    params.append('page', filter.page.toString());
    params.append('pageSize', filter.pageSize.toString());

    const response = await api.get<PaginatedResponse<Transaction>>(`/transactions/all?${params.toString()}`);
    return response.data;
  },

  // İşlem iptal et (Admin)
  cancelTransaction: async (transactionId: number): Promise<Transaction> => {
    const response = await api.put<Transaction>(`/transactions/${transactionId}/cancel`);
    return response.data;
  },
};
