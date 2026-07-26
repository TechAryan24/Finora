import { apiClient } from './apiClient';
import type { Account } from './accountService';

export interface Transaction {
  id: string;
  accountId: string;
  account?: Account;
  amount: number;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  category: string;
  merchant?: string;
  description?: string;
  date: string;
  paymentMethod?: string;
  tags?: string[];
  receiptUrl?: string;
  notes?: string;
  status: 'COMPLETED' | 'PENDING' | 'RECONCILED' | 'ARCHIVED';
  transferId?: string;
  linkedTransactionId?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TransactionFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  accountId?: string;
  type?: string;
  category?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateTransactionPayload {
  accountId: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  category?: string;
  merchant?: string;
  description?: string;
  date: string;
  paymentMethod?: string;
  tags?: string[];
  receiptUrl?: string;
  notes?: string;
  status?: string;
}

export interface UpdateTransactionPayload {
  accountId?: string;
  amount?: number;
  type?: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  category?: string;
  merchant?: string;
  description?: string;
  date?: string;
  paymentMethod?: string;
  tags?: string[];
  receiptUrl?: string;
  notes?: string;
  status?: string;
}

export interface TransferPayload {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  description?: string;
  date?: string;
  category?: string;
}

export interface TransactionsResponse {
  success: boolean;
  data: Transaction[];
  pagination: Pagination;
}

const triggerRefresh = () => window.dispatchEvent(new CustomEvent('financialDataChanged'));

export const transactionService = {
  getTransactions: async (params?: TransactionFilterParams): Promise<TransactionsResponse> => {
    const response = await apiClient.get('/transactions', { params });
    return response.data;
  },

  getAccountTransactions: async (accountId: string, params?: TransactionFilterParams): Promise<TransactionsResponse> => {
    const response = await apiClient.get(`/accounts/${accountId}/transactions`, { params });
    return response.data;
  },

  getTransactionById: async (id: string): Promise<Transaction> => {
    const response = await apiClient.get(`/transactions/${id}`);
    return response.data.data;
  },

  createTransaction: async (data: CreateTransactionPayload): Promise<Transaction> => {
    const response = await apiClient.post('/transactions', data);
    triggerRefresh();
    return response.data.data;
  },

  updateTransaction: async (id: string, data: UpdateTransactionPayload): Promise<Transaction> => {
    const response = await apiClient.patch(`/transactions/${id}`, data);
    triggerRefresh();
    return response.data.data;
  },

  deleteTransaction: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/transactions/${id}`);
    triggerRefresh();
    return response.data;
  },

  transfer: async (data: TransferPayload): Promise<any> => {
    const response = await apiClient.post('/transactions/transfer', data);
    triggerRefresh();
    return response.data.data;
  },

  bulkDelete: async (ids: string[]): Promise<{ success: boolean; count: number }> => {
    const response = await apiClient.delete('/transactions/bulk', { data: { ids } });
    triggerRefresh();
    return response.data;
  },

  exportCSV: async (params?: TransactionFilterParams): Promise<void> => {
    const response = await apiClient.get('/transactions/export/csv', {
      params,
      responseType: 'blob',
    });
    
    // Trigger file download in browser
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `finora_transactions_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  parseVoiceTransaction: async (text: string): Promise<{
    rawPrompt: string;
    amount: number;
    merchant: string;
    category: string;
    type: 'EXPENSE' | 'INCOME' | 'TRANSFER';
    description: string;
    paymentMethod: string;
  }> => {
    const response = await apiClient.post('/transactions/parse-voice', { text });
    return response.data.data;
  },
};

