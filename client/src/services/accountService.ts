import { apiClient } from './apiClient';

const triggerRefresh = () => window.dispatchEvent(new CustomEvent('financialDataChanged'));

export interface Account {
  id: string;
  name: string;
  type: string;
  institution?: string;
  accountNumber?: string;
  currency: string;
  openingBalance: number;
  currentBalance: number;
  color?: string;
  icon?: string;
  isDefault: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccountDTO {
  name: string;
  type: 'CHECKING' | 'SAVINGS' | 'CREDIT_CARD' | 'WALLET';
  openingBalance: number;
  institution?: string;
  accountNumber?: string;
  currency?: string;
  color?: string;
  icon?: string;
}

export const accountService = {
  getAccounts: async (): Promise<Account[]> => {
    const response = await apiClient.get('/accounts');
    return response.data.data;
  },

  getAccountSummary: async () => {
    const response = await apiClient.get('/accounts/summary');
    return response.data.data;
  },

  createAccount: async (data: CreateAccountDTO): Promise<Account> => {
    triggerRefresh();
    const response = await apiClient.post('/accounts', data);
    return response.data.data;
  }
};
