/**
 * FinancialAnalyticsService
 * 
 * Centralized production-grade financial calculation engine for Finora.
 * ALL financial calculations across Overview, Budgets, Reports, AI Insights,
 * and Health Score MUST be derived through this service.
 */

export interface TransactionItem {
  id: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  category: string;
  date: Date | string;
  merchant?: string | null;
  description?: string | null;
  accountId?: string;
  account?: {
    name: string;
    type: string;
    currency?: string;
  };
}

export interface AccountItem {
  id: string;
  name: string;
  type: string;
  openingBalance: number;
  currentBalance: number;
  currency?: string;
  isArchived: boolean;
}

export interface CategoryBudgetInfo {
  category: string;
  limit: number;
}





export interface HistoricalScorePoint {
  month: string;
  score: number;
}


export class FinancialAnalyticsService {
  /**
   * Calculate Total Balance:
   * SUM(Active Accounts Opening Balance) + SUM(Income Transactions) - SUM(Expense Transactions)
   */
  calculateTotalBalance(accounts: AccountItem[], transactions: TransactionItem[]): number {
    const activeAccounts = accounts.filter(a => !a.isArchived);
    const openingSum = activeAccounts.reduce((sum, a) => sum + (a.openingBalance || 0), 0);

    const totalIncome = this.calculateIncome(transactions);
    const totalExpenses = this.calculateExpenses(transactions);

    return Math.round((openingSum + totalIncome - totalExpenses) * 100) / 100;
  }

  /**
   * Calculate Total Income:
   * SUM of transactions strictly where type === 'INCOME'
   */
  calculateIncome(transactions: TransactionItem[]): number {
    const income = transactions
      .filter(t => t.type === 'INCOME')
      .reduce((sum, t) => sum + Math.abs(t.amount || 0), 0);
    return Math.round(income * 100) / 100;
  }

  /**
   * Calculate Total Expenses:
   * SUM of transactions strictly where type === 'EXPENSE'
   */
  calculateExpenses(transactions: TransactionItem[]): number {
    const expense = transactions
      .filter(t => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + Math.abs(t.amount || 0), 0);
    return Math.round(expense * 100) / 100;
  }

  /**
   * Calculate Net Cash Flow:
   * Total Income - Total Expenses
   */
  calculateNetCashFlow(income: number, expenses: number): number {
    return Math.round((income - expenses) * 100) / 100;
  }

  /**
   * Calculate Savings Rate:
   * (Net Cash Flow / Income) * 100
   * Safe division: Returns 0 if income === 0
   */
  calculateSavingsRate(income: number, netCashFlow: number): number {
    if (income <= 0) return 0;
    const rate = (netCashFlow / income) * 100;
    return Math.max(0, Math.min(100, Math.round(rate * 10) / 10));
  }

  /**
   * Calculate Category Breakdown:
   * Calculates category expense/income totals and percentages.
   * Uses Largest Remainder Method so percentages ALWAYS sum strictly to 100%.
   */
  calculateCategoryBreakdown(
    transactions: TransactionItem[],
    targetType: 'INCOME' | 'EXPENSE' = 'EXPENSE'
  ): Array<{ category: string; amount: number; count: number; percentage: number }> {
    const filtered = transactions.filter(t => t.type === targetType);
    const totalAmount = filtered.reduce((s, t) => s + Math.abs(t.amount || 0), 0);

    if (totalAmount <= 0) return [];

    const map = new Map<string, { amount: number; count: number }>();
    for (const t of filtered) {
      const cat = t.category || 'General';
      const cur = map.get(cat) || { amount: 0, count: 0 };
      cur.amount += Math.abs(t.amount || 0);
      cur.count += 1;
      map.set(cat, cur);
    }

    const items = Array.from(map.entries()).map(([category, data]) => {
      const rawPct = (data.amount / totalAmount) * 100;
      return {
        category,
        amount: Math.round(data.amount * 100) / 100,
        count: data.count,
        rawPct,
        floorPct: Math.floor(rawPct),
        remainder: rawPct - Math.floor(rawPct),
      };
    });

    // Largest Remainder Method for strict 100% total
    const sumFloors = items.reduce((s, i) => s + i.floorPct, 0);
    let diff = 100 - sumFloors;

    // Sort by remainder descending
    items.sort((a, b) => b.remainder - a.remainder);
    for (let i = 0; i < items.length && diff > 0; i++) {
      items[i].floorPct += 1;
      diff -= 1;
    }

    // Sort by amount descending for display
    items.sort((a, b) => b.amount - a.amount);

    return items.map(item => ({
      category: item.category,
      amount: item.amount,
      count: item.count,
      percentage: item.floorPct,
    }));
  }

  /**
   * Calculate Budget Metrics for a category:
   * Spent, Budget, Remaining, Exceeded, PercentUsed, Status
   */
  calculateCategoryBudgetMetrics(spent: number, limit: number) {
    const safeLimit = Math.max(0, limit);
    const safeSpent = Math.max(0, spent);

    const remaining = Math.max(0, Math.round((safeLimit - safeSpent) * 100) / 100);
    const exceeded = safeSpent > safeLimit ? Math.round((safeSpent - safeLimit) * 100) / 100 : 0;
    
    let percentUsed = 0;
    if (safeLimit > 0) {
      percentUsed = Math.round((safeSpent / safeLimit) * 100);
    } else if (safeSpent > 0) {
      percentUsed = 100;
    }

    let status: 'SAFE' | 'WARNING' | 'EXCEEDED' = 'SAFE';
    if (percentUsed > 100) status = 'EXCEEDED';
    else if (percentUsed >= 80) status = 'WARNING';

    return {
      limit: safeLimit,
      spent: safeSpent,
      remaining,
      exceeded,
      percentUsed,
      status,
    };
  }

  /**
   * Calculate Health Score Engine (0-100) with production weighted pillars:
   * - Savings Rate (30%)
   * - Budget Discipline (25%)
   * - Income Stability (15%)
   * - Expense Stability (15%)
   * - Emergency Savings (10%)
   * - Debt Ratio (5%)
   */
  
  calculateGrowth(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / Math.abs(previous)) * 100 * 100) / 100;
  }

  generateExecutiveSummary(
    income: number,
    expenses: number,
    net: number,
    savingsRate: number,
    topExpense: any
  ): string {
    if (net >= 0) {
      return `You had a positive cash flow of ₹${net.toFixed(2)} with a ${savingsRate.toFixed(1)}% savings rate. Keep it up!`;
    } else {
      return `You spent ₹${Math.abs(net).toFixed(2)} more than you earned this period.`;
    }
  }
}

export const financialAnalyticsService = new FinancialAnalyticsService();
