import { format, startOfWeek, startOfMonth, differenceInDays, parse } from 'date-fns';
import { reportRepository } from '../repositories/report.repository';
import { budgetRepository } from '../repositories/budget.repository';
import { accountRepository } from '../repositories/account.repository';
import { financialAnalyticsService, CategoryBudgetInfo } from './financialAnalytics.service';
import { HealthScoreEngine } from './healthScore/healthScoreEngine';
import { ValidationContext } from './healthScore/healthScore.types';
import { ruleEngineService } from './ruleEngine.service';
import { aiInsightService } from './aiInsight.service';
import { geminiService } from './gemini.service';
import { stripThinkingProcess } from '../ai/client/unifiedAIClient';
import { prisma } from '../prisma/client';


// ─── Shared helpers ──────────────────────────────────────────────────────────

function getPreviousPeriod(startDate: Date, endDate: Date): { prevStart: Date; prevEnd: Date } {
  const rangeDays = differenceInDays(endDate, startDate) + 1;
  const prevEnd = new Date(startDate);
  prevEnd.setDate(prevEnd.getDate() - 1);
  const prevStart = new Date(prevEnd);
  prevStart.setDate(prevStart.getDate() - rangeDays + 1);
  return { prevStart, prevEnd };
}

// Category color palette (consistent across all charts)
const CATEGORY_COLORS: Record<string, string> = {
  'Food & Dining': '#f97316',
  'Groceries': '#f59e0b',
  'Transportation': '#3b82f6',
  'Shopping': '#a855f7',
  'Entertainment': '#6366f1',
  'Healthcare': '#ef4444',
  'Bills & Utilities': '#eab308',
  'Education': '#14b8a6',
  'Travel': '#06b6d4',
  'Personal Care': '#10b981',
  'Housing & Rent': '#f97316',
  'Salary': '#22c55e',
  'Freelance': '#8b5cf6',
  'Investment': '#0ea5e9',
  'Refund': '#84cc16',
  'Business': '#f472b6',
  'General': '#64748b',
};

const DEFAULT_COLORS = [
  '#8b5cf6', '#3b82f6', '#f97316', '#10b981', '#ef4444',
  '#06b6d4', '#eab308', '#a855f7', '#f472b6', '#22c55e',
];

export function getCategoryColor(category: string, index: number): string {
  return CATEGORY_COLORS[category] ?? DEFAULT_COLORS[index % DEFAULT_COLORS.length];
}

// ─── Service class ────────────────────────────────────────────────────────────

export class ReportService {
  /** Resolve account IDs from filter (ALL = every account the user owns) */
  async resolveAccountIds(userId: string, accountId?: string): Promise<string[]> {
    if (accountId && accountId !== 'ALL') return [accountId];
    return reportRepository.getUserAccountIds(userId);
  }

  // ── Summary KPIs ────────────────────────────────────────────────────────────

  async getSummary(userId: string, startDate: Date, endDate: Date, accountIds: string[]) {
    const [groups, topExpense] = await Promise.all([
      reportRepository.getSummaryGroups(userId, startDate, endDate, accountIds),
      reportRepository.getTopExpense(userId, startDate, endDate, accountIds),
    ]);

    const incomeGroup = groups.find((g: any) => g.type === 'INCOME');
    const expenseGroup = groups.find((g: any) => g.type === 'EXPENSE');

    const totalIncome = financialAnalyticsService.calculateIncome([
      { id: '1', amount: incomeGroup?._sum.amount ?? 0, type: 'INCOME', category: 'General', date: startDate }
    ]);
    const totalExpenses = financialAnalyticsService.calculateExpenses([
      { id: '2', amount: expenseGroup?._sum.amount ?? 0, type: 'EXPENSE', category: 'General', date: startDate }
    ]);
    const totalCount = (incomeGroup?._count.id ?? 0) + (expenseGroup?._count.id ?? 0);
    const netCashFlow = financialAnalyticsService.calculateNetCashFlow(totalIncome, totalExpenses);
    const savingsRate = financialAnalyticsService.calculateSavingsRate(totalIncome, netCashFlow);
    const days = Math.max(1, differenceInDays(endDate, startDate) + 1);
    const avgDailySpend = Math.round((totalExpenses / days) * 100) / 100;
    const avgTransactionAmount = totalCount > 0
      ? Math.round(((totalIncome + totalExpenses) / totalCount) * 100) / 100
      : 0;

    // Previous period comparison
    const { prevStart, prevEnd } = getPreviousPeriod(startDate, endDate);
    const prevGroups = await reportRepository.getSummaryGroups(userId, prevStart, prevEnd, accountIds);
    const prevIncome = prevGroups.find((g: any) => g.type === 'INCOME')?._sum.amount ?? 0;
    const prevExpenses = prevGroups.find((g: any) => g.type === 'EXPENSE')?._sum.amount ?? 0;
    const prevNet = prevIncome - prevExpenses;

    const incomeChange = financialAnalyticsService.calculateGrowth(totalIncome, prevIncome);
    const expenseChange = financialAnalyticsService.calculateGrowth(totalExpenses, prevExpenses);
    const netChange = financialAnalyticsService.calculateGrowth(netCashFlow, prevNet);

    const executiveSummary = financialAnalyticsService.generateExecutiveSummary(
      totalIncome,
      totalExpenses,
      netCashFlow,
      savingsRate,
      topExpense ? { merchant: topExpense.merchant || 'Unknown', amount: topExpense.amount, category: topExpense.category } : null
    );

    return {
      totalIncome,
      totalExpenses,
      netCashFlow,
      savingsRate,
      avgDailySpend,
      avgTransactionAmount,
      transactionCount: totalCount,
      incomeCount: incomeGroup?._count.id ?? 0,
      expenseCount: expenseGroup?._count.id ?? 0,
      executiveSummary,
      highestExpense: topExpense
        ? {
            id: topExpense.id,
            merchant: topExpense.merchant || 'Unknown',
            category: topExpense.category,
            amount: topExpense.amount,
            date: topExpense.date,
          }
        : null,
      comparison: {
        incomeChange: incomeChange ?? 0,
        expenseChange: expenseChange ?? 0,
        netChange: netChange ?? 0,
        prevIncome,
        prevExpenses,
        hasPrevData: prevIncome > 0 || prevExpenses > 0,
      },
    };
  }

  // ── Cash flow time series ───────────────────────────────────────────────────

  async getCashFlow(
    userId: string,
    startDate: Date,
    endDate: Date,
    accountIds: string[],
    granularity: 'daily' | 'weekly' | 'monthly' = 'daily'
  ) {
    const rows = await reportRepository.getTimeSeriesRaw(userId, startDate, endDate, accountIds);

    // Group into buckets
    const buckets = new Map<string, { income: number; expense: number; count: number }>();

    for (const row of rows) {
      const d = new Date(row.date);
      let key: string;
      if (granularity === 'daily') {
        key = format(d, 'yyyy-MM-dd');
      } else if (granularity === 'weekly') {
        key = format(startOfWeek(d, { weekStartsOn: 1 }), 'yyyy-MM-dd');
      } else {
        key = format(startOfMonth(d), 'yyyy-MM');
      }

      if (!buckets.has(key)) buckets.set(key, { income: 0, expense: 0, count: 0 });
      const b = buckets.get(key)!;
      if (row.type === 'INCOME') b.income += row.amount;
      if (row.type === 'EXPENSE') b.expense += row.amount;
      b.count += 1;
    }

    return Array.from(buckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, data]) => ({
        date,
        income: Math.round(data.income * 100) / 100,
        expense: Math.round(data.expense * 100) / 100,
        net: Math.round((data.income - data.expense) * 100) / 100,
        count: data.count,
      }));
  }

  // ── Category breakdown ──────────────────────────────────────────────────────

  async getCategoryBreakdown(
    userId: string,
    startDate: Date,
    endDate: Date,
    accountIds: string[],
    type: 'INCOME' | 'EXPENSE'
  ) {
    const rows = await reportRepository.getCategoryBreakdown(userId, startDate, endDate, accountIds, type);
    const mappedCategoryTxns = rows.map((r: any, i: number) => ({
      id: String(i),
      amount: r._sum.amount ?? 0,
      type,
      category: r.category,
      date: startDate,
    }));

    const calculated = financialAnalyticsService.calculateCategoryBreakdown(mappedCategoryTxns, type);

    return calculated.map((c, i) => ({
      category: c.category,
      amount: c.amount,
      count: c.count,
      percentage: c.percentage, // Strictly totals 100% via Largest Remainder Method
      color: getCategoryColor(c.category, i),
    }));
  }

  // ── Monthly stacked bar ─────────────────────────────────────────────────────

  async getMonthlyTrend(userId: string, startDate: Date, endDate: Date, accountIds: string[]) {
    const rows = await reportRepository.getExpenseTransactionsForTrend(userId, startDate, endDate, accountIds);

    // Group by month → category
    const monthMap = new Map<string, Record<string, number>>();
    const allCategories = new Set<string>();

    for (const row of rows) {
      const monthKey = format(new Date(row.date), 'MMM yyyy');
      if (!monthMap.has(monthKey)) monthMap.set(monthKey, {});
      const m = monthMap.get(monthKey)!;
      m[row.category] = (m[row.category] ?? 0) + row.amount;
      allCategories.add(row.category);
    }

    const categories = Array.from(allCategories);
    const sortedEntries = Array.from(monthMap.entries()).sort(([a], [b]) => {
      const da = parse(a, 'MMM yyyy', new Date());
      const db = parse(b, 'MMM yyyy', new Date());
      return da.getTime() - db.getTime();
    });

    const data = sortedEntries.map(([month, cats]) => ({
      month,
      ...cats,
    }));

    return {
      data,
      categories,
      hasEnoughData: sortedEntries.length >= 2,
    };
  }

  // ── Largest transactions ────────────────────────────────────────────────────

  async getLargestTransactions(userId: string, startDate: Date, endDate: Date, accountIds: string[]) {
    const rows = await reportRepository.getLargestTransactions(userId, startDate, endDate, accountIds, 10);
    return rows.map((r: any, i: number) => ({
      rank: i + 1,
      id: r.id,
      merchant: r.merchant || r.description || 'Unknown',
      category: r.category,
      amount: r.amount,
      type: r.type,
      date: r.date,
      accountName: r.account.name,
      accountType: r.account.type,
    }));
  }

  // ── Calendar heatmap ────────────────────────────────────────────────────────

  async getHeatmap(userId: string, startDate: Date, endDate: Date, accountIds: string[]) {
    const rows = await reportRepository.getHeatmapRaw(userId, startDate, endDate, accountIds);
    const dayMap = new Map<string, { income: number; expense: number; count: number }>();

    for (const row of rows) {
      const key = format(new Date(row.date), 'yyyy-MM-dd');
      if (!dayMap.has(key)) dayMap.set(key, { income: 0, expense: 0, count: 0 });
      const d = dayMap.get(key)!;
      if (row.type === 'INCOME') d.income += row.amount;
      if (row.type === 'EXPENSE') d.expense += row.amount;
      d.count += 1;
    }

    return Array.from(dayMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, data]) => ({
        date,
        income: Math.round(data.income * 100) / 100,
        expense: Math.round(data.expense * 100) / 100,
        net: Math.round((data.income - data.expense) * 100) / 100,
        count: data.count,
      }));
  }

  // ── Recurring expense detection ─────────────────────────────────────────────

  async getRecurring(userId: string, accountIds: string[]) {
    const rows = await reportRepository.getExpensesForRecurring(userId, accountIds);

    const merchantMap = new Map<string, Array<{ amount: number; date: Date; category: string }>>();
    for (const row of rows) {
      const key = (row.merchant || '').toLowerCase().trim();
      if (!key) continue;
      if (!merchantMap.has(key)) merchantMap.set(key, []);
      merchantMap.get(key)!.push({ amount: row.amount, date: new Date(row.date), category: row.category });
    }

    const results: any[] = [];

    for (const [merchant, txns] of merchantMap.entries()) {
      if (txns.length < 2) continue;
      txns.sort((a, b) => a.date.getTime() - b.date.getTime());

      const gaps: number[] = [];
      for (let i = 1; i < txns.length; i++) {
        gaps.push(differenceInDays(txns[i].date, txns[i - 1].date));
      }

      const medianGap = gaps.sort((a, b) => a - b)[Math.floor(gaps.length / 2)];
      let frequency: string;
      if (medianGap <= 10) frequency = 'Weekly';
      else if (medianGap <= 35) frequency = 'Monthly';
      else if (medianGap <= 100) frequency = 'Quarterly';
      else frequency = 'Annual';

      const avgAmount = txns.reduce((s, t) => s + t.amount, 0) / txns.length;
      const lastDate = txns[txns.length - 1].date;
      const nextDate = new Date(lastDate);
      nextDate.setDate(nextDate.getDate() + medianGap);

      const confidence = Math.min(100, Math.round((txns.length / 4) * 100));
      const monthlyEstimate =
        frequency === 'Weekly' ? avgAmount * 4.33
        : frequency === 'Monthly' ? avgAmount
        : frequency === 'Quarterly' ? avgAmount / 3
        : avgAmount / 12;

      results.push({
        merchant: txns[0].category === 'General' ? merchant : merchant.charAt(0).toUpperCase() + merchant.slice(1),
        category: txns[0].category,
        avgAmount: Math.round(avgAmount * 100) / 100,
        frequency,
        medianGap,
        lastDate: lastDate.toISOString(),
        nextExpectedDate: nextDate.toISOString(),
        monthlyEstimate: Math.round(monthlyEstimate * 100) / 100,
        yearlyEstimate: Math.round(monthlyEstimate * 12 * 100) / 100,
        occurrences: txns.length,
        confidence,
      });
    }

    return results
      .filter((r) => r.confidence >= 30)
      .sort((a, b) => b.monthlyEstimate - a.monthlyEstimate)
      .slice(0, 10);
  }

  // ── Budget vs Actual ────────────────────────────────────────────────────────

  async getBudgetVsActual(userId: string, month: number, year: number, accountIds: string[]) {
    const monthlyBudget = await budgetRepository.findMonthlyBudget(userId, month, year);
    if (!monthlyBudget) return null;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const expenses = await reportRepository.getExpenseTransactionsForTrend(
      userId, startDate, endDate, accountIds
    );

    const spentByCategory: Record<string, number> = {};
    for (const e of expenses) {
      spentByCategory[e.category] = (spentByCategory[e.category] ?? 0) + e.amount;
    }

    const categories = monthlyBudget.categories.map((c: any) => {
      const spent = spentByCategory[c.category] ?? 0;
      const metrics = financialAnalyticsService.calculateCategoryBudgetMetrics(spent, c.limit);

      return {
        category: c.category,
        budget: c.limit,
        spent: metrics.spent,
        remaining: metrics.remaining,
        exceeded: metrics.exceeded,
        overBudget: metrics.status === 'EXCEEDED',
        percentUsed: metrics.percentUsed,
      };
    });

    const totalBudget = monthlyBudget.totalAmount;
    const totalSpent = expenses.reduce((s: number, e: any) => s + e.amount, 0);

    return {
      month,
      year,
      totalBudget,
      allocatedBudget: totalBudget,
      totalSpent: Math.round(totalSpent * 100) / 100,
      totalRemaining: Math.round((totalBudget - totalSpent) * 100) / 100,
      utilizationPct: totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0,
      categories,
    };
  }

  // ── Health Score Diagnostic ──────────────────────────────────────────────────

    async getHealthScore(userId: string, startDate: Date, endDate: Date, accountIds: string[]) {
    const { prevStart, prevEnd } = getPreviousPeriod(startDate, endDate);

    // Calculate historical months by finding the oldest transaction
    const oldestTx = await prisma.transaction.findFirst({
        where: { account: { userId } },
        orderBy: { date: 'asc' },
    });
    
    let historicalMonths = 0;
    const now = new Date();
    if (oldestTx) {
        const diffTime = Math.abs(now.getTime() - oldestTx.date.getTime());
        historicalMonths = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30));
    }

    const [accounts, summary, prevSummary] = await Promise.all([
      accountRepository.findAccountsByUserId(userId),
      this.getSummary(userId, startDate, endDate, accountIds),
      this.getSummary(userId, prevStart, prevEnd, accountIds).catch(() => null),
    ]);

    const budgetVsActual = await this.getBudgetVsActual(userId, now.getMonth() + 1, now.getFullYear(), accountIds);

    const categoryBudgets = (budgetVsActual?.categories || []).map((c: any) => ({
      category: c.category,
      limit: c.budget,
      spent: c.spent,
    }));

    // Fetch existing snapshots from DB (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(now.getMonth() - 5);
    
    const snapshots = await prisma.healthScoreSnapshot.findMany({
        where: { userId, createdAt: { gte: sixMonthsAgo } },
        orderBy: [{ year: 'asc' }, { month: 'asc' }],
    });

    const historicalScores = snapshots.map((s: any) => {
        const d = new Date();
        d.setMonth(s.month - 1);
        return {
            month: d.toLocaleString('default', { month: 'short' }),
            score: s.score
        };
    });

    const netCashFlow = summary.totalIncome - summary.totalExpenses;
    const savingsRate = financialAnalyticsService.calculateSavingsRate(summary.totalIncome, netCashFlow);

    const context: ValidationContext = {
      userId,
      historicalMonths,
      transactions: [],
      incomeCount: summary.incomeCount,
      expenseCount: summary.expenseCount,
      accounts: accounts as any[],
      categoryBudgets: categoryBudgets as any[],
      currentMonthIncome: summary.totalIncome,
      currentMonthExpenses: summary.totalExpenses,
      prevMonthIncome: prevSummary?.totalIncome || 0,
      prevMonthExpenses: prevSummary?.totalExpenses || 0,
      historicalScores,
      netCashFlow,
      savingsRate
    };

    const healthBreakdown = HealthScoreEngine.calculate(context);

    // Upsert current month's snapshot
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    
    try {
        await prisma.healthScoreSnapshot.upsert({
            where: {
                userId_month_year: {
                    userId,
                    month: currentMonth,
                    year: currentYear
                }
            },
            update: {
                score: healthBreakdown.score,
                confidence: healthBreakdown.confidenceLevel,
                breakdown: JSON.parse(JSON.stringify(healthBreakdown))
            },
            create: {
                userId,
                month: currentMonth,
                year: currentYear,
                score: healthBreakdown.score,
                confidence: healthBreakdown.confidenceLevel,
                breakdown: JSON.parse(JSON.stringify(healthBreakdown))
            }
        });
        
        // Ensure current month is in historical scores for chart if not already fetched
        if (!historicalScores.find((h: any) => h.month === now.toLocaleString('default', { month: 'short' }))) {
            healthBreakdown.historicalScores.push({
                month: now.toLocaleString('default', { month: 'short' }),
                score: healthBreakdown.score
            });
        }
    } catch (e) {
        console.error('Failed to upsert health score snapshot:', e);
    }

    // Generate Gemini AI natural explanation of the calculated score
    let aiSummary = `Your financial health score is ${healthBreakdown.score}/100 (${healthBreakdown.grade}). ${healthBreakdown.explanation}`;
    try {
      const prompt = `
You are Finora's AI Financial Advisor.
Review the following backend-calculated Health Score results for user:
- Health Score: ${healthBreakdown.score}/100
- Grade: ${healthBreakdown.grade}
- Rating: ${healthBreakdown.rating}
- Confidence: ${healthBreakdown.confidenceLevel}
- Monthly Income: ₹${summary.totalIncome}
- Monthly Expenses: ₹${summary.totalExpenses}
- Savings Rate: ${summary.savingsRate}%
- Key Strengths: ${healthBreakdown.strengths.join(', ')}
- Areas Needing Attention: ${healthBreakdown.weaknesses.join(', ')}

INSTRUCTIONS:
Write a concise, engaging 3-sentence AI summary in plain conversational English explaining why the user's score is at this level.
- Sentence 1: State their score and the primary reason for it (e.g. strong savings rate, high debt). You MUST reference at least one specific number from the data provided (e.g. "Your 30% savings rate...").
- Sentence 2: If Confidence is Low or Medium, explicitly mention that the score is a preliminary estimate because Finora needs more history or connected accounts to be certain. If Confidence is High, mention their consistent habits.
- Sentence 3: Provide the single highest-impact evidence-based action they should take next based on their weaknesses.

Rules:
- DO NOT recalculate or change the score.
- DO NOT use financial jargon.
- DO NOT overstate conclusions if Confidence is Low.
- Return ONLY the raw plain text paragraph.
`;
      const rawText = await geminiService.generateText(prompt, 'HealthScoreSummary');
      const cleanSummary = stripThinkingProcess(rawText);
      if (cleanSummary && cleanSummary.trim()) {
        aiSummary = cleanSummary.trim();
      }
    } catch (err: any) {
      console.warn('[ReportService] Gemini AI Health Score summary fallback:', err.message || err);
    }

    healthBreakdown.aiSummary = aiSummary;
    return healthBreakdown;
  }

  async getInsights(userId: string, startDate: Date, endDate: Date, accountIds: string[]) {
    try {
      const { prevStart, prevEnd } = getPreviousPeriod(startDate, endDate);
      const [currentRaw, prevRaw, userAccounts] = await Promise.all([
        reportRepository.getTimeSeriesRaw(userId, startDate, endDate, accountIds),
        reportRepository.getTimeSeriesRaw(userId, prevStart, prevEnd, accountIds),
        prisma.account.findMany({ where: { userId, isArchived: false } }),
      ]);

      const currentTxns = currentRaw.map((t: any, i: number) => ({
        id: String(i),
        amount: t.amount,
        type: t.type as 'INCOME' | 'EXPENSE' | 'TRANSFER',
        category: 'General',
        date: t.date,
      }));

      const prevTxns = prevRaw.map((t: any, i: number) => ({
        id: String(i),
        amount: t.amount,
        type: t.type as 'INCOME' | 'EXPENSE' | 'TRANSFER',
        category: 'General',
        date: t.date,
      }));

      const accountItems = userAccounts.map((a: any) => ({
        id: a.id,
        name: a.name,
        type: a.type,
        openingBalance: a.openingBalance,
        currentBalance: a.currentBalance,
        currency: a.currency,
        isArchived: a.isArchived,
      }));

      const rules = ruleEngineService.evaluateRules(currentTxns, prevTxns, accountItems, []);

      return rules.map(r => ({
        id: r.id,
        type: r.type === 'WARNING' ? 'warning' : r.type === 'ACHIEVEMENT' ? 'positive' : 'info',
        title: r.headline,
        message: `${r.prediction} ${r.suggestion}`,
      }));
    } catch (err: any) {
      console.warn('[ReportService] getInsights error:', err);
      return [];
    }
  }

  async getHomeFeed(userId: string, startDate: Date, endDate: Date, accountIds: string[]): Promise<any> {
    try {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      const userName = user?.name || user?.email?.split('@')[0] || 'User';

      const { prevStart, prevEnd } = getPreviousPeriod(startDate, endDate);
      const [summary, rawCategoryBreakdown, currentRaw, prevRaw, userAccounts] = await Promise.all([
        this.getSummary(userId, startDate, endDate, accountIds),
        this.getCategoryBreakdown(userId, startDate, endDate, accountIds, 'EXPENSE'),
        reportRepository.getTimeSeriesRaw(userId, startDate, endDate, accountIds),
        reportRepository.getTimeSeriesRaw(userId, prevStart, prevEnd, accountIds),
        prisma.account.findMany({ where: { userId, isArchived: false } }),
      ]);

      const currentTxns = currentRaw.map((t: any, i: number) => ({
        id: String(i),
        amount: t.amount,
        type: t.type as 'INCOME' | 'EXPENSE' | 'TRANSFER',
        category: 'General',
        date: t.date,
      }));

      const prevTxns = prevRaw.map((t: any, i: number) => ({
        id: String(i),
        amount: t.amount,
        type: t.type as 'INCOME' | 'EXPENSE' | 'TRANSFER',
        category: 'General',
        date: t.date,
      }));

      const accountItems = userAccounts.map((a: any) => ({
        id: a.id,
        name: a.name,
        type: a.type,
        openingBalance: a.openingBalance,
        currentBalance: a.currentBalance,
        currency: a.currency,
        isArchived: a.isArchived,
      }));

      const categoryBudgets: CategoryBudgetInfo[] = rawCategoryBreakdown.map(c => ({
        category: c.category,
        spent: c.amount,
        limit: c.amount * 1.2,
        percentUsed: 80,
        overBudget: false,
      }));

      const rules = ruleEngineService.evaluateRules(currentTxns, prevTxns, accountItems, categoryBudgets);

      const homeFeed = await aiInsightService.generateHomeFeed(userName, rules, summary, categoryBudgets);
      return homeFeed;
    } catch (err: any) {
      console.error('[ReportService] getHomeFeed error:', err);
      return {
        hero: {
          greeting: 'Hello',
          userFirstName: 'User',
          status: 'GOOD',
          statusHeadline: 'Financial Status Updated',
          statusSubtext: 'Your accounts and transactions are in sync.',
        },
        todayFocus: {
          id: 'focus_1',
          title: 'Review Recent Transactions',
          description: 'Keep track of daily cash flow.',
          actionText: 'View Activity',
          actionType: 'SHOW_TRANSACTIONS',
        },
        feed: [],
        savingsGoal: {
          goalName: 'General Reserve',
          targetAmount: 50000,
          currentAmount: 15000,
          percentage: 30,
          remainingAmount: 35000,
          targetMonth: 'Dec 2026',
        },
        coach: {
          insightText: 'Cash flow is active and tracked.',
          biggestOpportunity: 'Set category budgets to maintain healthy savings.',
          suggestedPrompts: ['How can I increase my monthly savings?', 'What are my top spending categories?'],
        },
      };
    }
  }
}

export const reportService = new ReportService();

