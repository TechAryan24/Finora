/**
 * FinancialCalculator
 * 
 * Centralized client-side financial analytics calculator for Finora UI.
 * Standardizes calculation logic across Overview, Transactions, Budgets, Reports, AI Insights,
 * and Health Score pages.
 */

export interface Transaction {
  id: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  category: string;
  date: string | Date;
  merchant?: string | null;
  description?: string | null;
  accountId?: string;
}

export interface Account {
  id: string;
  name: string;
  type: string;
  openingBalance: number;
  currentBalance: number;
  currency?: string;
  isArchived: boolean;
}

export const financialCalculator = {
  /**
   * Calculate Total Balance:
   * SUM(Opening Balance of active connected accounts) + SUM(INCOME txns) - SUM(EXPENSE txns)
   */
  calculateTotalBalance(accounts: Account[], transactions: Transaction[]): number {
    const activeAccounts = accounts.filter(a => !a.isArchived);
    const openingSum = activeAccounts.reduce((s, a) => s + (a.openingBalance || 0), 0);

    const incomeSum = this.calculateTotalIncome(transactions);
    const expenseSum = this.calculateTotalExpenses(transactions);

    return Math.round((openingSum + incomeSum - expenseSum) * 100) / 100;
  },

  /**
   * Calculate Total Income:
   * SUM of transactions strictly where type === 'INCOME'
   */
  calculateTotalIncome(transactions: Transaction[]): number {
    const total = transactions
      .filter(t => t.type === 'INCOME')
      .reduce((s, t) => s + Math.abs(t.amount || 0), 0);
    return Math.round(total * 100) / 100;
  },

  /**
   * Calculate Total Expenses:
   * SUM of transactions strictly where type === 'EXPENSE'
   */
  calculateTotalExpenses(transactions: Transaction[]): number {
    const total = transactions
      .filter(t => t.type === 'EXPENSE')
      .reduce((s, t) => s + Math.abs(t.amount || 0), 0);
    return Math.round(total * 100) / 100;
  },

  /**
   * Calculate Net Cash Flow:
   * Total Income - Total Expenses
   */
  calculateNetCashFlow(income: number, expenses: number): number {
    return Math.round((income - expenses) * 100) / 100;
  },

  /**
   * Calculate Savings Rate:
   * (Net Cash Flow / Income) * 100
   * Safe division (returns 0 if income === 0)
   */
  calculateSavingsRate(income: number, netCashFlow: number): number {
    if (income <= 0) return 0;
    const rate = (netCashFlow / income) * 100;
    return Math.max(0, Math.min(100, Math.round(rate * 10) / 10));
  },

  /**
   * Calculate Category Breakdown with Largest Remainder Method:
   * Guarantees total percentages sum strictly to 100%
   */
  calculateCategoryBreakdown(transactions: Transaction[], type: 'INCOME' | 'EXPENSE' = 'EXPENSE') {
    const filtered = transactions.filter(t => t.type === type);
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

    const sumFloors = items.reduce((s, i) => s + i.floorPct, 0);
    let diff = 100 - sumFloors;

    items.sort((a, b) => b.remainder - a.remainder);
    for (let i = 0; i < items.length && diff > 0; i++) {
      items[i].floorPct += 1;
      diff -= 1;
    }

    items.sort((a, b) => b.amount - a.amount);

    return items.map(i => ({
      category: i.category,
      amount: i.amount,
      count: i.count,
      percentage: i.floorPct,
    }));
  },

  /**
   * Calculate Growth Metrics:
   * (Current - Previous) / Previous * 100
   * Returns null if previous period has no data or is 0
   */
  calculateGrowth(current: number, previous: number): number | null {
    if (previous === 0 || previous === null || previous === undefined) {
      return null;
    }
    return Math.round(((current - previous) / Math.abs(previous)) * 100);
  },

  /**
   * Sort transactions by date descending (newest first)
   */
  sortTransactionsByDateDesc(transactions: Transaction[]): Transaction[] {
    return [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
};
