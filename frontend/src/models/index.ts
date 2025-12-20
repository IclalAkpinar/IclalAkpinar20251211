// User Models
export interface User {
  id: number;
  tckn: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber?: string;
  role: 'User' | 'Admin';
  isActive: boolean;
  createdAt: string;
}

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface RegisterRequest {
  tckn: string;
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
  user: User;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
}

// Account Models
export type AccountType = 'Vadesiz' | 'Vadeli' | 'Birikim' | 'Yatirim';

export interface Account {
  id: number;
  accountNumber: string;
  accountName: string;
  accountType: AccountType;
  balance: number;
  currency: string;
  isActive: boolean;
  createdAt: string;
  userId: number;
  ownerName?: string;
}

export interface CreateAccountRequest {
  accountName: string;
  accountType: number;
  currency: string;
}

export interface AccountDetail extends Account {
  recentTransactions: Transaction[];
}

// Transaction Models
export type TransactionType = 'Deposit' | 'Withdrawal' | 'Transfer' | 'Payment';
export type TransactionStatus = 'Pending' | 'Completed' | 'Failed' | 'Cancelled';

export interface Transaction {
  id: number;
  transactionNumber: string;
  transactionType: TransactionType;
  amount: number;
  description?: string;
  status: TransactionStatus;
  createdAt: string;
  sourceAccountId: number;
  sourceAccountNumber: string;
  targetAccountId?: number;
  targetAccountNumber?: string;
}

export interface TransferRequest {
  sourceAccountId: number;
  targetAccountNumber: string;
  amount: number;
  description?: string;
}

export interface DepositWithdrawRequest {
  accountId: number;
  amount: number;
  description?: string;
}

export interface TransactionFilter {
  accountId?: number;
  startDate?: string;
  endDate?: string;
  transactionType?: string;
  page: number;
  pageSize: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Notification Models
export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
}

// API Response
export interface ApiError {
  message: string;
}
