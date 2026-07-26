export interface CreateMonthlyBudgetDTO {
  name?: string;
  totalAmount: number;
  month: number; // 1-12
  year: number; // e.g. 2026
  notes?: string;
  accountIds?: string[];
  categories?: Array<{ category: string; limit: number }>;
}

export interface UpdateMonthlyBudgetDTO {
  name?: string;
  totalAmount?: number;
  notes?: string;
  accountIds?: string[];
}

export interface CreateCategoryBudgetDTO {
  budgetId: string;
  category: string;
  limit: number;
}

export interface UpdateCategoryBudgetDTO {
  limit: number;
}

export interface CategoryBudgetMetrics {
  id: string;
  budgetId: string;
  category: string;
  limit: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  status: 'SAFE' | 'WARNING' | 'EXCEEDED';
  month: string; // e.g. "July 2026"
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface MonthlyBudgetOverviewDTO {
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

export interface BudgetAlertDTO {
  id: string;
  category: string;
  percentUsed: number;
  spent: number;
  remaining: number;
  status: 'SAFE' | 'WARNING' | 'EXCEEDED';
  message: string;
}
