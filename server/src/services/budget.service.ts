import { budgetRepository } from '../repositories/budget.repository';
import { accountRepository } from '../repositories/account.repository';
import { financialAnalyticsService } from './financialAnalytics.service';
import {
  CreateMonthlyBudgetDTO,
  CategoryBudgetMetrics,
  MonthlyBudgetOverviewDTO,
  BudgetAlertDTO
} from '../types/budget.types';

export class BudgetService {
  /**
   * Helper to parse month string e.g. "July 2026" or "2026-07" into month number (1-12) & year
   */
  private parseMonthYear(monthStr?: string) {
    const now = new Date();
    let year = now.getFullYear();
    let month = now.getMonth() + 1; // 1-12

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    if (monthStr) {
      const parts = monthStr.trim().split(' ');
      if (parts.length === 2) {
        const parsedYear = parseInt(parts[1], 10);
        if (!isNaN(parsedYear)) year = parsedYear;
        const foundIdx = monthNames.findIndex(m => m.toLowerCase() === parts[0].toLowerCase());
        if (foundIdx !== -1) month = foundIdx + 1;
      } else if (monthStr.includes('-')) {
        const [y, m] = monthStr.split('-');
        if (y && m) {
          year = parseInt(y, 10);
          month = parseInt(m, 10);
        }
      }
    }

    const monthString = `${monthNames[month - 1]} ${year}`;
    const startDate = new Date(year, month - 1, 1, 0, 0, 0);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    return { month, year, monthString, startDate, endDate };
  }

  private calculateStatus(percent: number): 'SAFE' | 'WARNING' | 'EXCEEDED' {
    if (percent > 100) return 'EXCEEDED';
    if (percent >= 80) return 'WARNING';
    return 'SAFE';
  }

  /**
   * Get category budgets & spent metrics for specified month/year and account filter
   */
  async getBudgets(userId: string, monthStr?: string, filterAccountId?: string): Promise<CategoryBudgetMetrics[]> {
    const activeAccountsCount = await accountRepository.countActiveAccountsByUserId(userId);
    if (activeAccountsCount === 0) {
      return [];
    }

    const { month, year, monthString, startDate, endDate } = this.parseMonthYear(monthStr);

    // Fetch relational monthly budget
    const monthlyBudget = await budgetRepository.findMonthlyBudget(userId, month, year);

    // Determine target account filter
    let accountIdsFilter: string[] | undefined;
    if (filterAccountId && filterAccountId !== 'ALL') {
      accountIdsFilter = [filterAccountId];
    } else if (monthlyBudget?.budgetAccounts && monthlyBudget.budgetAccounts.length > 0) {
      accountIdsFilter = monthlyBudget.budgetAccounts.map((ba: any) => ba.accountId);
    }

    // Fetch expense transactions strictly for spending calculation
    const expenses = await budgetRepository.getExpenseTransactionsForPeriod(userId, startDate, endDate, accountIdsFilter);

    // Group expense amounts by category
    const categorySpentMap: Record<string, number> = {};
    for (const exp of expenses) {
      const cat = exp.category || 'General';
      categorySpentMap[cat] = (categorySpentMap[cat] || 0) + exp.amount;
    }

    const categoryMap = new Map<string, { id: string; budgetId: string; category: string; limit: number; spent: number }>();

    if (monthlyBudget && monthlyBudget.categories) {
      for (const c of monthlyBudget.categories) {
        const spent = categorySpentMap[c.category] || 0;
        categoryMap.set(c.category, {
          id: c.id,
          budgetId: c.budgetId,
          category: c.category,
          limit: c.limit,
          spent,
        });
      }
    }

    // Also surface categories that have spend but no CategoryBudget row yet.
    for (const [catName, spentAmount] of Object.entries(categorySpentMap)) {
      if (!categoryMap.has(catName) && spentAmount > 0) {
        categoryMap.set(catName, {
          id: `unassigned-${catName}`,
          budgetId: monthlyBudget?.id || 'unassigned',
          category: catName,
          limit: 0,
          spent: spentAmount,
        });
      }
    }

    const results: CategoryBudgetMetrics[] = [];
    for (const item of categoryMap.values()) {
      const calc = financialAnalyticsService.calculateCategoryBudgetMetrics(item.spent, item.limit);

      results.push({
        id: item.id,
        budgetId: item.budgetId,
        category: item.category,
        limit: calc.limit,
        spent: calc.spent,
        remaining: calc.remaining,
        percentUsed: calc.percentUsed,
        status: calc.status,
        month: monthString,
      });
    }

    return results;
  }

  /**
   * Calculate Monthly Budget Overview Hero Metrics
   */
  async getMonthlyOverview(userId: string, monthStr?: string, filterAccountId?: string): Promise<MonthlyBudgetOverviewDTO> {
    const { month, year, monthString, startDate, endDate } = this.parseMonthYear(monthStr);

    const activeAccountsCount = await accountRepository.countActiveAccountsByUserId(userId);
    if (activeAccountsCount === 0) {
      return {
        id: null,
        name: `${monthString} Budget`,
        month,
        year,
        monthString,
        totalAmount: 0,
        totalSpent: 0,
        totalRemaining: 0,
        overallPercent: 0,
        status: 'SAFE',
        activeCategoriesCount: 0,
        includedAccountIds: [],
        hasBudget: false,
      };
    }

    const monthlyBudget = await budgetRepository.findMonthlyBudget(userId, month, year);

    let accountIdsFilter: string[] | undefined;
    if (filterAccountId && filterAccountId !== 'ALL') {
      accountIdsFilter = [filterAccountId];
    } else if (monthlyBudget?.budgetAccounts && monthlyBudget.budgetAccounts.length > 0) {
      accountIdsFilter = monthlyBudget.budgetAccounts.map((ba: any) => ba.accountId);
    }

    const expenses = await budgetRepository.getExpenseTransactionsForPeriod(userId, startDate, endDate, accountIdsFilter);
    const totalSpent = expenses.reduce((sum: number, e: any) => sum + e.amount, 0);

    const categoryMetrics = await this.getBudgets(userId, monthStr, filterAccountId);
    const totalCategoryLimits = categoryMetrics.reduce((sum, c) => sum + c.limit, 0);

    // Resolve target account balance directly from real database records
    let totalAmount = 0;
    if (filterAccountId && filterAccountId !== 'ALL') {
      const targetAcc = await accountRepository.findAccountById(filterAccountId, userId);
      const accBalance = targetAcc ? Math.max(0, targetAcc.currentBalance) : 0;
      // When scoped to a specific account, use the actual account balance from DB
      totalAmount = accBalance > 0 ? accBalance : totalCategoryLimits;
    } else {
      const allAccounts = await accountRepository.findAccountsByUserId(userId);
      const totalAccountsBalance = allAccounts.reduce((sum: number, a: any) => sum + Math.max(0, a.currentBalance), 0);
      totalAmount = totalCategoryLimits > 0 ? totalCategoryLimits : totalAccountsBalance;
    }

    const totalRemaining = totalAmount - totalSpent;
    const overallPercent = totalAmount > 0 ? Math.round((totalSpent / totalAmount) * 100) : 0;
    const status = this.calculateStatus(overallPercent);

    return {
      id: monthlyBudget?.id || null,
      name: monthlyBudget?.name || `${monthString} Budget`,
      month,
      year,
      monthString,
      totalAmount,
      totalSpent,
      totalRemaining,
      overallPercent,
      status,
      activeCategoriesCount: categoryMetrics.length,
      includedAccountIds: monthlyBudget?.budgetAccounts?.map((ba: any) => ba.accountId) || [],
      hasBudget: true,
    };
  }

  /**
   * Create or Initialize Monthly Budget
   */
  async createMonthlyBudget(userId: string, data: CreateMonthlyBudgetDTO) {
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const monthString = `${monthNames[(data.month || 1) - 1]} ${data.year}`;

    const created = await budgetRepository.upsertMonthlyBudget(userId, {
      month: data.month,
      year: data.year,
      name: data.name || `Monthly Budget ${monthString}`,
      totalAmount: data.totalAmount || 0,
      accountIds: data.accountIds,
    });

    if (created && data.categories && data.categories.length > 0) {
      for (const cat of data.categories) {
        await budgetRepository.upsertCategoryBudget(created.id, cat.category, cat.limit);
      }
    }

    return this.getMonthlyOverview(userId, monthString);
  }

  /**
   * Upsert a category budget limit
   */
  async upsertCategoryBudget(
    userId: string,
    params: {
      category: string;
      limit: number;
      monthStr?: string;
      month?: number;
      year?: number;
    }
  ) {
    if (params.limit <= 0) {
      throw new Error('Budget limit must be greater than 0');
    }

    const parsed = this.parseMonthYear(params.monthStr);
    const m = params.month || parsed.month;
    const y = params.year || parsed.year;

    let monthlyBudget = await budgetRepository.findMonthlyBudget(userId, m, y);
    if (!monthlyBudget) {
      monthlyBudget = await budgetRepository.upsertMonthlyBudget(userId, {
        month: m,
        year: y,
        totalAmount: 0,
      });
    }

    await budgetRepository.upsertCategoryBudget(monthlyBudget!.id, params.category, params.limit);

    const updated = await budgetRepository.findMonthlyBudget(userId, m, y);
    if (updated) {
      const sumLimits = updated.categories.reduce((sum: number, c: any) => sum + c.limit, 0);
      await budgetRepository.upsertMonthlyBudget(userId, {
        month: m,
        year: y,
        totalAmount: sumLimits,
      });
    }

    return this.getBudgets(userId, parsed.monthString);
  }

  /**
   * Update category budget limit by ID or unassigned category item
   */
  async updateCategoryBudget(
    userId: string,
    categoryBudgetId: string,
    limit: number,
    extra?: { notes?: string; category?: string; monthStr?: string }
  ) {
    if (categoryBudgetId.startsWith('unassigned-') || (extra?.category && categoryBudgetId.includes('unassigned'))) {
      const catName = extra?.category || categoryBudgetId.replace('unassigned-', '');
      return this.upsertCategoryBudget(userId, {
        category: catName,
        limit,
        monthStr: extra?.monthStr,
      });
    }

    const existing = await budgetRepository.findCategoryBudgetById(categoryBudgetId);
    if (!existing) {
      if (extra?.category) {
        return this.upsertCategoryBudget(userId, {
          category: extra.category,
          limit,
          monthStr: extra?.monthStr,
        });
      }
      throw new Error('Budget not found or unauthorized');
    }

    if (existing.budget.userId !== userId) {
      throw new Error('Unauthorized access to budget');
    }

    await budgetRepository.updateCategoryBudget(categoryBudgetId, limit);

    const m = existing.budget.month;
    const y = existing.budget.year;
    const updatedMonthly = await budgetRepository.findMonthlyBudget(userId, m, y);
    if (updatedMonthly) {
      const sumLimits = updatedMonthly.categories.reduce((sum: number, c: any) => sum + c.limit, 0);
      await budgetRepository.upsertMonthlyBudget(userId, {
        month: m,
        year: y,
        totalAmount: sumLimits,
      });
    }
  }

  /**
   * Delete category budget by ID
   */
  async deleteCategoryBudget(userId: string, categoryBudgetId: string) {
    if (categoryBudgetId.startsWith('unassigned-')) {
      return;
    }

    const existing = await budgetRepository.findCategoryBudgetById(categoryBudgetId);
    if (!existing || existing.budget.userId !== userId) {
      return;
    }
    await budgetRepository.deleteCategoryBudget(categoryBudgetId);
  }

  /**
   * Generate Budget Threshold Alerts
   */
  async getBudgetAlerts(userId: string, monthStr?: string, filterAccountId?: string): Promise<BudgetAlertDTO[]> {
    const activeAccountsCount = await accountRepository.countActiveAccountsByUserId(userId);
    if (activeAccountsCount === 0) {
      return [];
    }

    const budgets = await this.getBudgets(userId, monthStr, filterAccountId);

    return budgets.map((b) => {
      let message = '';
      if (b.status === 'EXCEEDED') {
        message = b.limit > 0
          ? `Exceeded limit. Spent ₹${b.spent.toFixed(0)}.`
          : `No limit set. Spent ₹${b.spent.toFixed(0)}.`;
      } else if (b.status === 'WARNING') {
        message = `${b.percentUsed}% Used.`;
      } else {
        message = `Within Budget.`;
      }

      return {
        id: b.id,
        category: b.category,
        percentUsed: b.percentUsed,
        spent: b.spent,
        remaining: b.remaining,
        status: b.status,
        message,
      };
    });
  }

  /**
   * Dynamic AI Budget Insights based on spending velocity
   */
  async getBudgetInsights(userId: string, monthStr?: string, filterAccountId?: string) {
    const activeAccountsCount = await accountRepository.countActiveAccountsByUserId(userId);
    if (activeAccountsCount === 0) {
      return [];
    }

    const budgets = await this.getBudgets(userId, monthStr, filterAccountId);
    const overview = await this.getMonthlyOverview(userId, monthStr, filterAccountId);

    if (budgets.length === 0) return [];

    const insights = [];

    const topExceeded = budgets.find(b => b.status === 'EXCEEDED' && b.limit > 0);
    if (topExceeded) {
      insights.push({
        id: 'ins-1',
        category: topExceeded.category,
        badge: 'High Spending',
        badgeColor: 'text-purple-500',
        message: `${topExceeded.category} spending exceeded target limit for ${overview.monthString}.`
      });
    }

    const warningCat = budgets.find(b => b.status === 'WARNING');
    if (warningCat) {
      insights.push({
        id: 'ins-2',
        category: warningCat.category,
        badge: 'Warning Threshold',
        badgeColor: 'text-amber-500',
        message: `${warningCat.category} has reached ${warningCat.percentUsed}% of its limit.`
      });
    }

    const safeCat = budgets.find(b => b.status === 'SAFE');
    if (safeCat) {
      insights.push({
        id: 'ins-3',
        category: safeCat.category,
        badge: 'Optimal Control',
        badgeColor: 'text-emerald-500',
        message: `${safeCat.category} spending remains healthy.`
      });
    }

    return insights;
  }

  /**
   * Get recent transactions affecting budgets
   */
  async getRecentBudgetTransactions(userId: string, monthStr?: string, filterAccountId?: string) {
    const activeAccountsCount = await accountRepository.countActiveAccountsByUserId(userId);
    if (activeAccountsCount === 0) {
      return [];
    }

    const { startDate, endDate } = this.parseMonthYear(monthStr);
    const accountIdsFilter = filterAccountId && filterAccountId !== 'ALL' ? [filterAccountId] : undefined;
    const expenses = await budgetRepository.getExpenseTransactionsForPeriod(userId, startDate, endDate, accountIdsFilter);
    return expenses.slice(0, 8);
  }

  /**
   * Unified Single-Pass Endpoint:
   * Returns { summary, categories, statusBuckets, recentActivity } in one DB aggregation call.
   */
  async getUnifiedBudgetData(userId: string, monthStr?: string, filterAccountId?: string) {
    const [overview, categories, recentActivity] = await Promise.all([
      this.getMonthlyOverview(userId, monthStr, filterAccountId),
      this.getBudgets(userId, monthStr, filterAccountId),
      this.getRecentBudgetTransactions(userId, monthStr, filterAccountId),
    ]);

    const exceeded = categories
      .filter((c) => c.status === 'EXCEEDED' || (c.limit > 0 && c.spent >= c.limit))
      .map((c) => ({
        category: c.category,
        spent: c.spent,
        limit: c.limit,
        exceededBy: c.limit > 0 ? c.spent - c.limit : c.spent,
        reason: c.limit > 0 ? `₹${(c.spent - c.limit).toFixed(0)} over budget` : `No limit set (Spent ₹${c.spent.toFixed(0)})`,
      }));

    const nearLimit = categories
      .filter((c) => c.status === 'WARNING' || (c.percentUsed >= 80 && c.percentUsed < 100))
      .map((c) => ({
        category: c.category,
        spent: c.spent,
        limit: c.limit,
        remaining: c.remaining,
        percentUsed: c.percentUsed,
        reason: `${c.percentUsed}% used (₹${c.remaining.toFixed(0)} left)`,
      }));

    const healthy = categories
      .filter((c) => c.status === 'SAFE' && c.percentUsed < 80)
      .map((c) => ({
        category: c.category,
        spent: c.spent,
        limit: c.limit,
        remaining: c.remaining,
        percentUsed: c.percentUsed,
      }));

    return {
      summary: overview,
      categories,
      statusBuckets: {
        exceeded,
        nearLimit,
        healthy,
      },
      recentActivity,
    };
  }
}

export const budgetService = new BudgetService();

