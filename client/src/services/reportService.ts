import { apiClient } from './apiClient';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface ReportFilters {
  accountId: string;
  startDate: string;
  endDate: string;
  preset: string;
}

export interface ReportSummary {
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  savingsRate: number;
  avgDailySpend: number;
  avgTransactionAmount: number;
  transactionCount: number;
  executiveSummary?: string;
  highestExpense: {
    id: string;
    merchant: string;
    category: string;
    amount: number;
    date: string;
  } | null;
  comparison: {
    incomeChange: number;
    expenseChange: number;
    netChange: number;
    prevIncome: number;
    prevExpenses: number;
    hasPrevData?: boolean;
  };
}

export function getDefaultFilters(): ReportFilters {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
  return {
    accountId: 'ALL',
    startDate: start,
    endDate: end,
    preset: 'this_month',
  };
}

export interface CashFlowPoint {
  date: string;
  income: number;
  expense: number;
  net: number;
  count: number;
}

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  count: number;
  percentage: number;
  color: string;
}

export interface MonthlyTrendData {
  data: Array<Record<string, any>>;
  categories: string[];
}

export interface LargestTransaction {
  rank: number;
  id: string;
  merchant: string;
  category: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  date: string;
  accountName: string;
  accountType: string;
}

export interface HeatmapDay {
  date: string;
  income: number;
  expense: number;
  net: number;
  count: number;
}

export interface RecurringItem {
  merchant: string;
  category: string;
  avgAmount: number;
  frequency: string;
  lastDate: string;
  nextExpectedDate: string;
  monthlyEstimate: number;
  yearlyEstimate: number;
  occurrences: number;
  confidence: number;
}

export interface BudgetVsActual {
  month: number;
  year: number;
  totalBudget: number;
  totalSpent: number;
  totalRemaining: number;
  categories: Array<{
    category: string;
    budget: number;
    spent: number;
    remaining: number;
    overBudget: boolean;
    percentUsed: number;
  }>;
}

export interface ReportInsight {
  id: string;
  type: 'positive' | 'warning' | 'negative' | 'info';
  title: string;
  message: string;
}

// ─── Service ───────────────────────────────────────────────────────────────────

export interface SnapshotCardData {
  key: string;
  title: string;
  icon: string;
  status: 'Excellent' | 'Good' | 'Stable' | 'Needs Attention' | 'Needs Improvement' | 'Insufficient Data';
  statusType: 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'NEUTRAL';

  score: number;
  grade?: string;
  rating?: string;
  confidenceLevel?: 'High' | 'Medium' | 'Low';
  explanation?: string;
  description: string;
  recommendation: string;
  weightPct: number;
  isInsufficientData?: boolean;
}

export interface TopPriorityItemData {
  rank: number;
  title: string;
  estimatedImpact: number;
  category: string;
  actionText: string;
  actionLink: string;
}

export interface HistoricalScorePointData {
  month: string;
  score: number;
}

export interface HealthScoreResponse {
  score: number;
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' | 'F';
  rating: string;
  confidenceLevel: 'High' | 'Medium' | 'Low';
  explanation: string;
  percentile: number;
  lastUpdated: string;
  monthlyChange: number;
  trend: 'UP' | 'DOWN' | 'STABLE';
  statusBadge: string;
  snapshotCards: SnapshotCardData[];
  topPriorities: TopPriorityItemData[];
  strengths: string[];
  weaknesses: string[];
  historicalScores: HistoricalScorePointData[];
  bestMonth?: { month: string; score: number };
  worstMonth?: { month: string; score: number };
  aiSummary?: string;
}

function buildParams(filters: ReportFilters, extra?: Record<string, string | undefined>) {
  const p: Record<string, string> = {
    startDate: filters.startDate,
    endDate: filters.endDate,
  };
  if (filters.accountId && filters.accountId !== 'ALL') p.accountId = filters.accountId;
  if (extra) {
    Object.entries(extra).forEach(([k, v]) => { if (v) p[k] = v; });
  }
  return p;
}

export const reportService = {
  getSummary: async (filters: ReportFilters): Promise<ReportSummary> => {
    const r = await apiClient.get('/reports/summary', { params: buildParams(filters) });
    return r.data.data;
  },

  getCashFlow: async (filters: ReportFilters, granularity: 'daily' | 'weekly' | 'monthly'): Promise<CashFlowPoint[]> => {
    const r = await apiClient.get('/reports/cash-flow', {
      params: buildParams(filters, { granularity }),
    });
    return r.data.data;
  },

  getCategoryBreakdown: async (filters: ReportFilters, type: 'EXPENSE' | 'INCOME'): Promise<CategoryBreakdownItem[]> => {
    const r = await apiClient.get('/reports/category-breakdown', {
      params: buildParams(filters, { type }),
    });
    return r.data.data;
  },

  getMonthlyTrend: async (filters: ReportFilters): Promise<MonthlyTrendData> => {
    const r = await apiClient.get('/reports/monthly-trend', { params: buildParams(filters) });
    return r.data.data;
  },

  getLargestTransactions: async (filters: ReportFilters): Promise<LargestTransaction[]> => {
    const r = await apiClient.get('/reports/largest-transactions', { params: buildParams(filters) });
    return r.data.data;
  },

  getHeatmap: async (filters: ReportFilters): Promise<HeatmapDay[]> => {
    const r = await apiClient.get('/reports/heatmap', { params: buildParams(filters) });
    return r.data.data;
  },

  getRecurring: async (filters: ReportFilters): Promise<RecurringItem[]> => {
    const r = await apiClient.get('/reports/recurring', {
      params: filters.accountId && filters.accountId !== 'ALL' ? { accountId: filters.accountId } : {},
    });
    return r.data.data;
  },

  getBudgetVsActual: async (month: number, year: number, filters: ReportFilters): Promise<BudgetVsActual | null> => {
    const r = await apiClient.get('/reports/budget-vs-actual', {
      params: buildParams(filters, { month: String(month), year: String(year) }),
    });
    return r.data.data;
  },

  getInsights: async (filters: ReportFilters): Promise<ReportInsight[]> => {
    const r = await apiClient.get('/reports/insights', { params: buildParams(filters) });
    return r.data.data;
  },

  getHealthScore: async (filters?: Partial<ReportFilters>): Promise<HealthScoreResponse> => {
    const r = await apiClient.get('/reports/health-score', {
      params: filters ? buildParams({ accountId: filters.accountId || 'ALL', startDate: filters.startDate || '', endDate: filters.endDate || '', preset: 'THIS_MONTH' }) : {},
    });
    return r.data.data;
  },

  getHomeFeed: async (filters?: ReportFilters): Promise<any> => {
    const f = filters || getDefaultFilters();
    const r = await apiClient.get('/reports/home-feed', { params: buildParams(f) });
    return r.data.data;
  },

  // ── Executive Report System Client Endpoints ──────────────────────────────
  exportReport: async (filters: ReportFilters, format: 'PDF' | 'EXCEL' | 'CSV', timeframe = 'MONTHLY'): Promise<Blob> => {
    const r = await apiClient.post(
      '/reports/export',
      { format, timeframe },
      {
        params: buildParams(filters),
        responseType: 'blob',
      }
    );
    return r.data;
  },

  sendEmailReport: async (filters: ReportFilters, email?: string): Promise<{ success: boolean; message: string; previewUrl?: string }> => {
    const r = await apiClient.post(
      '/reports/send-email',
      { email },
      { params: buildParams(filters) }
    );
    return r.data;
  },

  getPreferences: async (): Promise<any> => {
    const r = await apiClient.get('/reports/preferences');
    return r.data.data;
  },

  updatePreferences: async (data: any): Promise<any> => {
    const r = await apiClient.put('/reports/preferences', data);
    return r.data.data;
  },

  getSchedules: async (): Promise<any[]> => {
    const r = await apiClient.get('/reports/schedules');
    return r.data.data;
  },

  createSchedule: async (data: any): Promise<any> => {
    const r = await apiClient.post('/reports/schedules', data);
    return r.data;
  },

  deleteSchedule: async (id: string): Promise<any> => {
    const r = await apiClient.delete(`/reports/schedules/${id}`);
    return r.data;
  },

  getHistory: async (): Promise<any[]> => {
    const r = await apiClient.get('/reports/history');
    return r.data.data;
  },

  deleteHistory: async (id: string): Promise<any> => {
    const r = await apiClient.delete(`/reports/history/${id}`);
    return r.data;
  },
};


