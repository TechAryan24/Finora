import { prisma } from '../../prisma/client';
import { UserContextSnapshot } from '../types/copilot.types';
import { startOfMonth, endOfMonth } from 'date-fns';

export class ContextBuilder {
  /**
   * Build complete user financial context snapshot.
   */
  static async buildUserContext(userId: string, conversationSummary?: string): Promise<UserContextSnapshot> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, currency: true }
    });

    if (!user) {
      throw new Error(`User with ID ${userId} not found.`);
    }

    // Accounts balance
    const accounts = await prisma.account.findMany({
      where: { userId, isArchived: false }
    });

    const totalBalance = accounts.reduce((sum: number, a: any) => sum + a.currentBalance, 0);

    // Current month budget
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const budget = await prisma.monthlyBudget.findFirst({
      where: { userId, month: currentMonth, year: currentYear },
      include: { categories: true }
    });

    // Current month income & expenses
    const startDate = startOfMonth(now);
    const endDate = endOfMonth(now);

    const currentMonthTx = await prisma.transaction.findMany({
      where: {
        account: { userId },
        date: { gte: startDate, lte: endDate }
      }
    });

    let currentMonthIncome = 0;
    let currentMonthExpense = 0;
    const categorySpendMap: Record<string, number> = {};

    currentMonthTx.forEach((t: any) => {
      if (t.type === 'INCOME') currentMonthIncome += t.amount;
      if (t.type === 'EXPENSE') {
        currentMonthExpense += t.amount;
        categorySpendMap[t.category] = (categorySpendMap[t.category] || 0) + t.amount;
      }
    });

    // Health Score
    const latestHealthScore = await prisma.healthScoreSnapshot.findFirst({
      where: { userId },
      orderBy: [{ year: 'desc' }, { month: 'desc' }]
    });

    // Goals
    const goals = await (prisma as any).goal.findMany({
      where: { userId, isCompleted: false },
      take: 5
    });

    const userPref = await prisma.userPreference.findUnique({
      where: { userId }
    });

    const savingsRate = currentMonthIncome > 0 ? Number((((currentMonthIncome - currentMonthExpense) / currentMonthIncome) * 100).toFixed(1)) : 0;

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        currency: user.currency || '₹',
        aiResponseStyle: userPref?.aiResponseStyle || 'balanced'
      },
      netWorth: totalBalance,
      totalBalance,
      accountSummaries: accounts.map((a: any) => ({ id: a.id, name: a.name, type: a.type, balance: a.currentBalance })),
      currentMonthBudget: budget ? {
        budgetName: budget.name,
        totalLimit: budget.totalAmount,
        totalSpent: currentMonthExpense,
        remaining: budget.totalAmount - currentMonthExpense,
        categories: budget.categories.map((c: any) => ({
          category: c.category,
          limit: c.limit,
          spent: categorySpendMap[c.category] || 0
        }))
      } : null,
      latestHealthScore: latestHealthScore ? {
        score: latestHealthScore.score,
        confidence: latestHealthScore.confidence,
        month: latestHealthScore.month,
        year: latestHealthScore.year
      } : null,
      activeGoals: goals.map((g: any) => ({
        id: g.id,
        title: g.title,
        targetAmount: g.targetAmount,
        currentAmount: g.currentAmount,
        progressPercentage: g.targetAmount > 0 ? Number(((g.currentAmount / g.targetAmount) * 100).toFixed(1)) : 0
      })),
      recentSpendingTrend: {
        currentMonthIncome,
        currentMonthExpense,
        savingsRate
      },
      conversationSummary
    };
  }
}
