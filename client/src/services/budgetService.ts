import { apiClient } from './apiClient';

const triggerRefresh = () => window.dispatchEvent(new CustomEvent('financialDataChanged'));

export interface BudgetMetrics {
  id: string;
  budgetId?: string;
  category: string;
  limit: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  status: 'SAFE' | 'WARNING' | 'EXCEEDED';
  month: string;
  accountIds?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface MonthlyOverview {
  id: string | null;
  name: string;
  month: number;
  year: number;
  monthString: string;
  totalAmount: number;
  totalSpent: number;
  totalRemaining: number;
  overallPercent: number;
  status: 'SAFE' | 'WARNING' | 'EXCEEDED';
  activeCategoriesCount: number;
  includedAccountIds: string[];
  hasBudget: boolean;
}

export interface BudgetAlert {
  id: string;
  category: string;
  percentUsed: number;
  spent: number;
  remaining: number;
  status: 'SAFE' | 'WARNING' | 'EXCEEDED';
  message: string;
}

export interface BudgetInsight {
  id: string;
  category: string;
  badge: string;
  badgeColor: string;
  message: string;
}

export interface CreateBudgetPayload {
  category: string;
  limit: number;
  month: string;
  notes?: string;
  accountIds?: string[];
}

export interface UpdateBudgetPayload {
  limit?: number;
  notes?: string;
  accountIds?: string[];
  category?: string;
  month?: string;
}

export interface StatusBuckets {
  exceeded: Array<{ category: string; spent: number; limit: number; exceededBy: number; reason: string }>;
  nearLimit: Array<{ category: string; spent: number; limit: number; remaining: number; percentUsed: number; reason: string }>;
  healthy: Array<{ category: string; spent: number; limit: number; remaining: number; percentUsed: number }>;
}

export interface UnifiedBudgetData {
  summary: MonthlyOverview;
  categories: BudgetMetrics[];
  statusBuckets: StatusBuckets;
  recentActivity: any[];
}

export const budgetService = {
  getUnifiedBudgetData: async (month?: string, accountId?: string): Promise<UnifiedBudgetData> => {
    const params: any = {};
    if (month) params.month = month;
    if (accountId && accountId !== 'ALL') params.accountId = accountId;
    const response = await apiClient.get('/budgets/bundle', { params });
    return response.data.data;
  },

  getBudgets: async (month?: string, accountId?: string): Promise<BudgetMetrics[]> => {
    const params: any = {};
    if (month) params.month = month;
    if (accountId && accountId !== 'ALL') params.accountId = accountId;
    const response = await apiClient.get('/budgets', { params });
    return response.data.data;
  },

  getMonthlyOverview: async (month?: string, accountId?: string): Promise<MonthlyOverview> => {
    const params: any = {};
    if (month) params.month = month;
    if (accountId && accountId !== 'ALL') params.accountId = accountId;
    const response = await apiClient.get('/budgets/overview', { params });
    return response.data.data;
  },

  getAlerts: async (month?: string, accountId?: string): Promise<BudgetAlert[]> => {
    const params: any = {};
    if (month) params.month = month;
    if (accountId && accountId !== 'ALL') params.accountId = accountId;
    const response = await apiClient.get('/budgets/alerts', { params });
    return response.data.data;
  },

  getActivity: async (month?: string, accountId?: string): Promise<any[]> => {
    const params: any = {};
    if (month) params.month = month;
    if (accountId && accountId !== 'ALL') params.accountId = accountId;
    const response = await apiClient.get('/budgets/activity', { params });
    return response.data.data;
  },

  getInsights: async (month?: string, accountId?: string): Promise<BudgetInsight[]> => {
    const params: any = {};
    if (month) params.month = month;
    if (accountId && accountId !== 'ALL') params.accountId = accountId;
    const response = await apiClient.get('/budgets/insights', { params });
    return response.data.data;
  },

  createBudget: async (data: CreateBudgetPayload): Promise<any> => {
    const response = await apiClient.post('/budgets', data);
    return response.data.data;
  },

  updateBudget: async (id: string, data: UpdateBudgetPayload): Promise<any> => {
    const response = await apiClient.patch(`/budgets/${id}`, data);
    return response.data.data;
  },

  deleteBudget: async (id: string): Promise<void> => {
    await apiClient.delete(`/budgets/${id}`);
  },
};
